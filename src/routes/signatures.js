const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const db = require('../db');
const logger = require('../logger');

// List signatures
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM signatures WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error({ err }, 'List signatures error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create signature
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, body, isDefault } = req.body;
    if (!name || !body) return res.status(400).json({ error: 'Name and body are required' });

    // If setting as default, unset other defaults
    if (isDefault) {
      await db.query('UPDATE signatures SET is_default = false WHERE user_id = $1', [req.user.id]);
    }

    const result = await db.query(
      `INSERT INTO signatures (user_id, name, body, is_default)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user.id, name.slice(0, 100), body.slice(0, 2000), !!isDefault]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Create signature error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update signature
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, body, isDefault } = req.body;

    if (isDefault) {
      await db.query('UPDATE signatures SET is_default = false WHERE user_id = $1', [req.user.id]);
    }

    const result = await db.query(
      `UPDATE signatures SET name = COALESCE($3, name), body = COALESCE($4, body),
       is_default = COALESCE($5, is_default), updated_at = NOW()
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      [parseInt(req.params.id), req.user.id, name, body, isDefault != null ? !!isDefault : null]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Signature not found' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Update signature error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete signature
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM signatures WHERE id = $1 AND user_id = $2 RETURNING id', [parseInt(req.params.id), req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Signature not found' });
    res.json({ deleted: true });
  } catch (err) {
    logger.error({ err }, 'Delete signature error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
