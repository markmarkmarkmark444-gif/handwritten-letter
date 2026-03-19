const express = require('express');
const router = express.Router();
const { generateLetterData } = require('../services/letterService');

router.post('/generate', (req, res) => {
  const { text, style, recipientName, senderName } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Letter text is required' });
  }

  const letterData = generateLetterData({
    text,
    style: style || 'casual',
    recipientName: recipientName || '',
    senderName: senderName || '',
  });

  res.json(letterData);
});

router.get('/styles', (req, res) => {
  res.json({
    styles: [
      { id: 'casual', name: 'Casual', description: 'Relaxed, everyday handwriting' },
      { id: 'formal', name: 'Formal', description: 'Neat, elegant cursive' },
      { id: 'playful', name: 'Playful', description: 'Fun, bouncy lettering' },
    ],
  });
});

module.exports = router;
