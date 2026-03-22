const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const db = require('../db');
const logger = require('../logger');

// List drafts
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT d.*, c.name AS contact_name, s.name AS signature_name
       FROM drafts d
       LEFT JOIN contacts c ON d.contact_id = c.id
       LEFT JOIN signatures s ON d.signature_id = s.id
       WHERE d.user_id = $1 ORDER BY d.updated_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error({ err }, 'List drafts error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single draft
router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM drafts WHERE id = $1 AND user_id = $2', [parseInt(req.params.id), req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Draft not found' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Get draft error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create or update draft (upsert)
router.post('/', authenticate, async (req, res) => {
  try {
    const { id, recipientName, recipientAddress, letterText, letterStyle, itemType, cardOccasion, signatureId, contactId } = req.body;

    if (id) {
      // Update existing draft
      const result = await db.query(
        `UPDATE drafts SET recipient_name = $3, recipient_address = $4, letter_text = $5,
         letter_style = $6, item_type = $7, card_occasion = $8, signature_id = $9, contact_id = $10, updated_at = NOW()
         WHERE id = $1 AND user_id = $2 RETURNING *`,
        [parseInt(id), req.user.id, recipientName || '', recipientAddress || '', letterText || '',
         letterStyle || 'casual', itemType || 'letter', cardOccasion || null, signatureId || null, contactId || null]
      );
      if (!result.rows[0]) return res.status(404).json({ error: 'Draft not found' });
      return res.json(result.rows[0]);
    }

    // Create new draft
    const result = await db.query(
      `INSERT INTO drafts (user_id, recipient_name, recipient_address, letter_text, letter_style, item_type, card_occasion, signature_id, contact_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [req.user.id, recipientName || '', recipientAddress || '', letterText || '',
       letterStyle || 'casual', itemType || 'letter', cardOccasion || null, signatureId || null, contactId || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Save draft error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete draft
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM drafts WHERE id = $1 AND user_id = $2 RETURNING id', [parseInt(req.params.id), req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Draft not found' });
    res.json({ deleted: true });
  } catch (err) {
    logger.error({ err }, 'Delete draft error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
