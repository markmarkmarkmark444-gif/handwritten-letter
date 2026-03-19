const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');
const { generateLetterData } = require('./letterService');

const OUTPUT_DIR = path.join(__dirname, '..', '..', 'output', 'letters');

function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
}

function renderLetterImage({ text, style, recipientName, senderName }) {
  const letterData = generateLetterData({ text, style, recipientName, senderName });

  const canvas = createCanvas(letterData.width, letterData.height);
  const ctx = canvas.getContext('2d');

  // Background — warm paper color
  ctx.fillStyle = letterData.backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle paper texture lines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.03)';
  ctx.lineWidth = 0.5;
  for (let y = letterData.style.lineHeight; y < canvas.height; y += letterData.style.lineHeight) {
    ctx.beginPath();
    ctx.moveTo(30, y + 48);
    ctx.lineTo(canvas.width - 30, y + 48);
    ctx.stroke();
  }

  // Render each character with handwriting variations
  for (const charData of letterData.characters) {
    if (charData.char === ' ') continue;

    ctx.save();
    ctx.translate(charData.x, charData.y);
    ctx.rotate(charData.rotation);

    ctx.font = `${charData.fontSize}px serif`;
    ctx.fillStyle = charData.color;

    // Slight opacity variation for ink effect
    ctx.globalAlpha = 0.85 + Math.random() * 0.15;
    ctx.fillText(charData.char, 0, 0);

    ctx.restore();
  }

  return { canvas, letterData };
}

function saveLetterImage(orderId, { text, style, recipientName, senderName }) {
  ensureOutputDir();

  const { canvas } = renderLetterImage({ text, style, recipientName, senderName });

  const filename = `letter-${orderId}-${Date.now()}.png`;
  const filepath = path.join(OUTPUT_DIR, filename);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filepath, buffer);

  return {
    filename,
    filepath,
    url: `/output/letters/${filename}`,
    size: buffer.length,
  };
}

module.exports = { renderLetterImage, saveLetterImage, OUTPUT_DIR };
