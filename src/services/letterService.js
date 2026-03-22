const { applyHandwritingVariation } = require('../utils/variation');

const STYLE_CONFIG = {
  casual: {
    fontFamily: 'cursive',
    fontSize: 22,
    lineHeight: 36,
    letterSpacing: 1.2,
    slant: 0,
    wobble: 2.5,
    inkColor: '#1a1a2e',
  },
  formal: {
    fontFamily: 'cursive',
    fontSize: 20,
    lineHeight: 34,
    letterSpacing: 0.8,
    slant: 12,
    wobble: 0.8,
    inkColor: '#0a0a1a',
  },
  playful: {
    fontFamily: 'cursive',
    fontSize: 24,
    lineHeight: 40,
    letterSpacing: 1.5,
    slant: -5,
    wobble: 4.0,
    inkColor: '#2d3436',
  },
};

// Paper colors per service type — inmate mail requires white paper (all states)
const PAPER_COLOR = {
  premium: '#fdf6e3',  // warm cream cardstock
  inmate: '#ffffff',   // white paper (facility compliance)
};

function generateLetterData({ text, style, recipientName, senderName, serviceType }) {
  const config = STYLE_CONFIG[style] || STYLE_CONFIG.casual;

  const lines = formatLetterText(text, recipientName, senderName);

  const characters = [];
  let y = 60;

  for (const line of lines) {
    let x = 40;
    for (const char of line) {
      const variation = applyHandwritingVariation(config);
      characters.push({
        char,
        x: x + variation.offsetX,
        y: y + variation.offsetY,
        rotation: variation.rotation,
        fontSize: config.fontSize + variation.sizeVariation,
        color: config.inkColor,
      });
      x += config.fontSize * config.letterSpacing + variation.spacingVariation;
    }
    y += config.lineHeight;
  }

  return {
    characters,
    width: 700,
    height: Math.max(400, y + 60),
    backgroundColor: PAPER_COLOR[serviceType] || PAPER_COLOR.premium,
    style: config,
  };
}

function formatLetterText(text, recipientName, senderName) {
  const lines = [];

  if (recipientName) {
    lines.push(`Dear ${recipientName},`);
    lines.push('');
  }

  const words = text.split(' ');
  let currentLine = '';
  const maxLineLength = 45;

  for (const word of words) {
    if ((currentLine + ' ' + word).trim().length > maxLineLength) {
      lines.push(currentLine.trim());
      currentLine = word;
    } else {
      currentLine = currentLine ? currentLine + ' ' + word : word;
    }
  }
  if (currentLine.trim()) {
    lines.push(currentLine.trim());
  }

  if (senderName) {
    lines.push('');
    lines.push(`With love,`);
    lines.push(senderName);
  }

  return lines;
}

module.exports = { generateLetterData, formatLetterText };
