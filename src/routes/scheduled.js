const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const db = require('../db');
const logger = require('../logger');

// List scheduled sends
router.get('/', authenticate, async (req, res) => {
  try {
    const status = req.query.status || 'scheduled';
    const result = await db.query(
      `SELECT ss.*, c.name AS contact_name
       FROM scheduled_sends ss
       LEFT JOIN contacts c ON ss.contact_id = c.id
       WHERE ss.user_id = $1 AND ss.status = $2
       ORDER BY ss.send_date ASC LIMIT 100`,
      [req.user.id, status]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error({ err }, 'List scheduled sends error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create scheduled send
router.post('/', authenticate, async (req, res) => {
  try {
    const { contactId, recipientName, recipientAddress, letterText, letterStyle, itemType, cardOccasion, sendDate, recurring } = req.body;

    if (!recipientName || !letterText || !sendDate) {
      return res.status(400).json({ error: 'Recipient name, letter text, and send date are required' });
    }

    const parsedDate = new Date(sendDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Invalid send date' });
    }

    const validRecurring = ['none', 'yearly'];
    const resolvedRecurring = validRecurring.includes(recurring) ? recurring : 'none';

    const result = await db.query(
      `INSERT INTO scheduled_sends (user_id, contact_id, recipient_name, recipient_address, letter_text, letter_style, item_type, card_occasion, send_date, recurring)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [req.user.id, contactId || null, recipientName.slice(0, 255), (recipientAddress || '').slice(0, 2000),
       letterText.slice(0, 5000), letterStyle || 'casual', itemType || 'letter', cardOccasion || null,
       parsedDate.toISOString().split('T')[0], resolvedRecurring]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Create scheduled send error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Cancel scheduled send
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      `UPDATE scheduled_sends SET status = 'canceled', updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND status = 'scheduled' RETURNING *`,
      [parseInt(req.params.id), req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Scheduled send not found or already processed' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Cancel scheduled send error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update scheduled send
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { recipientName, recipientAddress, letterText, letterStyle, sendDate, recurring, cardOccasion } = req.body;

    const result = await db.query(
      `UPDATE scheduled_sends SET
       recipient_name = COALESCE($3, recipient_name),
       recipient_address = COALESCE($4, recipient_address),
       letter_text = COALESCE($5, letter_text),
       letter_style = COALESCE($6, letter_style),
       send_date = COALESCE($7, send_date),
       recurring = COALESCE($8, recurring),
       card_occasion = $9,
       updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND status = 'scheduled' RETURNING *`,
      [parseInt(req.params.id), req.user.id, recipientName, recipientAddress, letterText, letterStyle,
       sendDate ? new Date(sendDate).toISOString().split('T')[0] : null, recurring, cardOccasion || null]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Scheduled send not found or already processed' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Update scheduled send error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
