const express = require('express');
const router = express.Router();
const { generateLetterData } = require('../services/letterService');
const { renderLetterImage } = require('../services/imageService');

router.post('/generate', (req, res) => {
  const { text, style, recipientName, senderName } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Letter text is required' });
  }

  if (text.length > 5000) {
    return res.status(400).json({ error: 'Letter text must be under 5000 characters' });
  }

  const validStyles = ['casual', 'formal', 'playful'];

  const letterData = generateLetterData({
    text: text.slice(0, 5000),
    style: validStyles.includes(style) ? style : 'casual',
    recipientName: (recipientName || '').slice(0, 200),
    senderName: (senderName || '').slice(0, 200),
  });

  res.json(letterData);
});

router.post('/preview', (req, res) => {
  const { text, style, recipientName, senderName } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Letter text is required' });
  }

  if (text.length > 5000) {
    return res.status(400).json({ error: 'Letter text must be under 5000 characters' });
  }

  const validStyles = ['casual', 'formal', 'playful'];

  const { canvas } = renderLetterImage({
    text: text.slice(0, 5000),
    style: validStyles.includes(style) ? style : 'casual',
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
