const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const router = express.Router();
const db = require('../db');
const config = require('../config');
const logger = require('../logger');
const { authenticate, generateToken } = require('../middleware/auth');
const { sendWelcomeEmail, sendEmail } = require('../services/emailService');
const { createCustomer } = require('../services/stripeService');

router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, companyName, serviceType } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    if (!['premium', 'inmate', 'soldier'].includes(serviceType)) {
      return res.status(400).json({ error: 'Service type must be "premium" or "inmate"' });
    }

    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    let stripeCustomerId = null;
    try {
      const customer = await createCustomer(email, fullName);
      stripeCustomerId = customer.id;
    } catch {
      // Stripe may not be configured in dev
    }

    const result = await db.query(
      `INSERT INTO users (email, password_hash, full_name, company_name, service_type, stripe_customer_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, full_name, service_type, role, created_at`,
      [email, passwordHash, fullName, companyName || null, serviceType, stripeCustomerId]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    sendWelcomeEmail(email, fullName).catch(() => {});

    res.status(201).json({ user, token });
  } catch (err) {
    logger.error({ err }, 'Signup error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);

    res.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        service_type: user.service_type,
        role: user.role,
      },
      token,
    });
  } catch (err) {
    logger.error({ err }, 'Login error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, email, full_name, company_name, service_type, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Get profile error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const { fullName, companyName } = req.body;
    const result = await db.query(
      `UPDATE users SET full_name = COALESCE($2, full_name), company_name = COALESCE($3, company_name), updated_at = NOW()
       WHERE id = $1 RETURNING id, email, full_name, company_name, service_type, role`,
      [req.user.id, fullName, companyName]
    );
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Update profile error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Forgot password — sends reset link via email
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const result = await db.query('SELECT id, full_name FROM users WHERE email = $1', [email]);
    // Always return success to avoid email enumeration
    if (!result.rows[0]) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const user = result.rows[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Invalidate any existing tokens for this user
    await db.query('UPDATE password_reset_tokens SET used = true WHERE user_id = $1 AND used = false', [user.id]);

    await db.query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, token, expiresAt]
    );

    const resetUrl = `${config.appUrl}/reset-password?token=${token}`;
    await sendEmail(
      email,
      'Reset your InkSent password',
      `<h2>Password Reset</h2>
      <p>Hi ${user.full_name},</p>
      <p>You requested a password reset. Click the link below to set a new password:</p>
      <p><a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#1b2a4a;color:#fff;text-decoration:none;border-radius:4px;">Reset Password</a></p>
      <p>This link expires in 1 hour.</p>
      <p>If you didn't request this, you can safely ignore this email.</p>`
    );

    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (err) {
    logger.error({ err }, 'Forgot password error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset password — validates token and sets new password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const result = await db.query(
      'SELECT * FROM password_reset_tokens WHERE token = $1 AND used = false AND expires_at > NOW()',
      [token]
    );

    if (!result.rows[0]) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const resetToken = result.rows[0];
    const passwordHash = await bcrypt.hash(password, 12);

    await db.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, resetToken.user_id]);
    await db.query('UPDATE password_reset_tokens SET used = true WHERE id = $1', [resetToken.id]);

    res.json({ message: 'Password has been reset. You can now log in.' });
  } catch (err) {
    logger.error({ err }, 'Reset password error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
