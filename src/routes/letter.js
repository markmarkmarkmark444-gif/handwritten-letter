const express = require('express');
const router = express.Router();
const { generateLetterData } = require('../services/letterService');
const { renderLetterImage } = require('../services/imageService');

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

router.post('/preview', (req, res) => {
  const { text, style, recipientName, senderName } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Letter text is required' });
  }

  const { canvas } = renderLetterImage({
    text,
    style: style || 'casual',
    recipientName: recipientName || '',
    senderName: senderName || '',
  });

  res.setHeader('Content-Type', 'image/png');
  res.send(canvas.toBuffer('image/png'));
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
