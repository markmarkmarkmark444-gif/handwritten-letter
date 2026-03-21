const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const db = require('../db');
const logger = require('../logger');

const CARD_TEMPLATES = [
  { occasion: 'birthday', name: 'Happy Birthday', defaultText: 'Wishing you a wonderful birthday filled with joy and happiness! May this year bring you everything you\'ve been hoping for.', style: 'playful' },
  { occasion: 'birthday', name: 'Birthday Wishes', defaultText: 'Happy Birthday! Another year older, another year wiser. Here\'s to celebrating you today and every day.', style: 'casual' },
  { occasion: 'christmas', name: 'Merry Christmas', defaultText: 'Wishing you a Merry Christmas and a Happy New Year! May the holiday season bring you warmth, joy, and cherished moments with loved ones.', style: 'formal' },
  { occasion: 'christmas', name: 'Season\'s Greetings', defaultText: 'Season\'s Greetings! Wishing you peace, love, and happiness this holiday season and throughout the new year.', style: 'casual' },
  { occasion: 'mothers_day', name: 'Happy Mother\'s Day', defaultText: 'Happy Mother\'s Day! Thank you for everything you do. Your love and dedication mean the world to me.', style: 'formal' },
  { occasion: 'fathers_day', name: 'Happy Father\'s Day', defaultText: 'Happy Father\'s Day! Thank you for your guidance, strength, and unwavering support. You\'re the best dad anyone could ask for.', style: 'formal' },
  { occasion: 'thanksgiving', name: 'Grateful Thanks', defaultText: 'Happy Thanksgiving! I\'m so grateful to have you in my life. Wishing you a day filled with family, food, and thankfulness.', style: 'casual' },
  { occasion: 'thinking_of_you', name: 'Thinking of You', defaultText: 'Just wanted you to know that I\'m thinking of you today. You\'re in my thoughts and I hope you\'re doing well.', style: 'casual' },
  { occasion: 'thank_you', name: 'Thank You', defaultText: 'Thank you so much for your kindness and generosity. Your thoughtfulness truly made a difference and I\'m incredibly grateful.', style: 'formal' },
  { occasion: 'congratulations', name: 'Congratulations', defaultText: 'Congratulations on your amazing achievement! Your hard work and dedication have truly paid off. So proud of you!', style: 'playful' },
  { occasion: 'sympathy', name: 'With Sympathy', defaultText: 'I\'m so sorry for your loss. Please know that you\'re in my thoughts during this difficult time. If there\'s anything I can do, please don\'t hesitate to reach out.', style: 'formal' },
  { occasion: 'get_well', name: 'Get Well Soon', defaultText: 'Sending you warm wishes for a speedy recovery. Take care of yourself and know that you\'re in my thoughts. Get well soon!', style: 'casual' },
  { occasion: 'easter', name: 'Happy Easter', defaultText: 'Happy Easter! Wishing you a beautiful day filled with sunshine, springtime joy, and time with loved ones.', style: 'playful' },
  { occasion: 'general', name: 'Just Because', defaultText: 'Just wanted to drop you a note to say hello and let you know I\'m thinking of you. Hope all is well!', style: 'casual' },
];

// List available occasions
router.get('/occasions', (req, res) => {
  const occasions = [...new Set(CARD_TEMPLATES.map(t => t.occasion))].map(o => ({
    id: o,
    name: o.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
    templates: CARD_TEMPLATES.filter(t => t.occasion === o).length,
  }));
  res.json(occasions);
});

// List templates for an occasion
router.get('/templates', (req, res) => {
  const { occasion } = req.query;
  if (occasion) {
    return res.json(CARD_TEMPLATES.filter(t => t.occasion === occasion));
  }
  res.json(CARD_TEMPLATES);
});

// Get saved card templates from DB
router.get('/saved', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM card_templates ORDER BY occasion, name');
    // Merge built-in + DB templates
    const all = [...CARD_TEMPLATES, ...result.rows.map(r => ({
      id: r.id,
      occasion: r.occasion,
      name: r.name,
      defaultText: r.default_text,
      style: r.style,
      custom: true,
    }))];
    res.json(all);
  } catch (err) {
    logger.error({ err }, 'Get saved templates error');
    res.json(CARD_TEMPLATES);
  }
});

module.exports = router;
