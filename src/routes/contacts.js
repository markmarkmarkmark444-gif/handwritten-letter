const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const db = require('../db');
const logger = require('../logger');

// List contacts
router.get('/', authenticate, async (req, res) => {
  try {
    const { search, tag } = req.query;
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const offset = parseInt(req.query.offset) || 0;

    let query = 'SELECT * FROM contacts WHERE user_id = $1';
    const params = [req.user.id];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (name ILIKE $${params.length} OR email ILIKE $${params.length} OR address ILIKE $${params.length})`;
    }
    if (tag) {
      params.push(`%${tag}%`);
      query += ` AND tags ILIKE $${params.length}`;
    }

    query += ' ORDER BY name ASC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    logger.error({ err }, 'List contacts error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single contact
router.get('/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM contacts WHERE id = $1 AND user_id = $2', [parseInt(req.params.id), req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Contact not found' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Get contact error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create contact
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, address, email, phone, birthday, tags, notes } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const result = await db.query(
      `INSERT INTO contacts (user_id, name, address, email, phone, birthday, tags, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, name.slice(0, 255), (address || '').slice(0, 2000), (email || '').slice(0, 255),
       (phone || '').slice(0, 50), birthday || null, (tags || '').slice(0, 500), (notes || '').slice(0, 2000)]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Create contact error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update contact
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, address, email, phone, birthday, tags, notes } = req.body;
    const result = await db.query(
      `UPDATE contacts SET name = COALESCE($3, name), address = COALESCE($4, address),
       email = COALESCE($5, email), phone = COALESCE($6, phone), birthday = $7,
       tags = COALESCE($8, tags), notes = COALESCE($9, notes), updated_at = NOW()
       WHERE id = $1 AND user_id = $2 RETURNING *`,
      [parseInt(req.params.id), req.user.id, name, address, email, phone, birthday || null, tags, notes]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Contact not found' });
    res.json(result.rows[0]);
  } catch (err) {
    logger.error({ err }, 'Update contact error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete contact
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const result = await db.query('DELETE FROM contacts WHERE id = $1 AND user_id = $2 RETURNING id', [parseInt(req.params.id), req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Contact not found' });
    res.json({ deleted: true });
  } catch (err) {
    logger.error({ err }, 'Delete contact error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// CSV Import
router.post('/import', authenticate, async (req, res) => {
  try {
    const { csv } = req.body;
    if (!csv || typeof csv !== 'string') {
      return res.status(400).json({ error: 'CSV data is required as a string' });
    }

    const lines = csv.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      return res.status(400).json({ error: 'CSV must have a header row and at least one data row' });
    }

    // Parse header
    const header = parseCSVLine(lines[0]).map(h => h.toLowerCase().trim());
    const nameIdx = header.findIndex(h => h === 'name' || h === 'full name' || h === 'contact name');
    const addressIdx = header.findIndex(h => h === 'address' || h === 'mailing address' || h === 'street');
    const emailIdx = header.findIndex(h => h === 'email' || h === 'email address');
    const phoneIdx = header.findIndex(h => h === 'phone' || h === 'phone number' || h === 'tel');
    const birthdayIdx = header.findIndex(h => h === 'birthday' || h === 'dob' || h === 'date of birth');
    const tagsIdx = header.findIndex(h => h === 'tags' || h === 'tag' || h === 'group' || h === 'category');

    if (nameIdx === -1) {
      return res.status(400).json({ error: 'CSV must have a "name" column' });
    }

    const imported = [];
    const errors = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCSVLine(lines[i]);
      const name = (cols[nameIdx] || '').trim();
      if (!name) {
        errors.push({ row: i + 1, error: 'Missing name' });
        continue;
      }

      try {
        const result = await db.query(
          `INSERT INTO contacts (user_id, name, address, email, phone, birthday, tags)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [
            req.user.id,
            name.slice(0, 255),
            (addressIdx >= 0 ? (cols[addressIdx] || '') : '').slice(0, 2000),
            (emailIdx >= 0 ? (cols[emailIdx] || '') : '').slice(0, 255),
            (phoneIdx >= 0 ? (cols[phoneIdx] || '') : '').slice(0, 50),
            birthdayIdx >= 0 ? parseDate(cols[birthdayIdx]) : null,
            (tagsIdx >= 0 ? (cols[tagsIdx] || '') : '').slice(0, 500),
          ]
        );
        imported.push(result.rows[0]);
      } catch (err) {
        errors.push({ row: i + 1, error: err.message });
      }
    }

    res.json({ imported: imported.length, errors: errors.length, errorDetails: errors.slice(0, 20) });
  } catch (err) {
    logger.error({ err }, 'CSV import error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Upcoming birthdays
router.get('/birthdays/upcoming', authenticate, async (req, res) => {
  try {
    const days = Math.min(parseInt(req.query.days) || 30, 365);
    const result = await db.query(
      `SELECT * FROM contacts WHERE user_id = $1 AND birthday IS NOT NULL
       AND (
         (EXTRACT(MONTH FROM birthday) * 100 + EXTRACT(DAY FROM birthday))
         BETWEEN
         (EXTRACT(MONTH FROM CURRENT_DATE) * 100 + EXTRACT(DAY FROM CURRENT_DATE))
         AND
         (EXTRACT(MONTH FROM (CURRENT_DATE + $2::int * INTERVAL '1 day')) * 100 + EXTRACT(DAY FROM (CURRENT_DATE + $2::int * INTERVAL '1 day')))
       )
       ORDER BY EXTRACT(MONTH FROM birthday), EXTRACT(DAY FROM birthday)`,
      [req.user.id, days]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error({ err }, 'Upcoming birthdays error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// CSV parsing helper — handles quoted fields
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseDate(str) {
  if (!str || !str.trim()) return null;
  const d = new Date(str.trim());
  return isNaN(d.getTime()) ? null : d.toISOString().split('T')[0];
}

module.exports = router;
