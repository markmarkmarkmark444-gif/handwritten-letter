const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const db = require('../db');
const { authenticate, generateToken } = require('../middleware/auth');
const { sendWelcomeEmail } = require('../services/emailService');
const { createCustomer } = require('../services/stripeService');

router.post('/signup', async (req, res) => {
  try {
    const { email, password, fullName, companyName, serviceType } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ error: 'Email, password, and full name are required' });
    }

    if (!['premium', 'inmate'].includes(serviceType)) {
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
    console.error('Signup error:', err);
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
    console.error('Login error:', err);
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
    console.error('Get profile error:', err);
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
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
