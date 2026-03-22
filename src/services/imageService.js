const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');
const { generateLetterData } = require('./letterService');
const config = require('../config');
const logger = require('../logger');

const OUTPUT_DIR = path.join(__dirname, '..', '..', 'output', 'letters');
const MAX_LOCAL_FILES = 500;

let s3Client = null;

function getS3Client() {
  if (s3Client) return s3Client;
  if (!config.s3.bucket || !config.s3.accessKeyId) return null;

  const { S3Client } = require('@aws-sdk/client-s3');
  s3Client = new S3Client({
    region: config.s3.region,
    credentials: {
      accessKeyId: config.s3.accessKeyId,
      secretAccessKey: config.s3.secretAccessKey,
    },
  });
  return s3Client;
}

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

async function uploadToS3(buffer, filename) {
  const client = getS3Client();
  if (!client) return null;

  const { PutObjectCommand } = require('@aws-sdk/client-s3');
  const key = `letters/${filename}`;

  await client.send(new PutObjectCommand({
    Bucket: config.s3.bucket,
    Key: key,
    Body: buffer,
    ContentType: 'image/png',
  }));

  return `https://${config.s3.bucket}.s3.${config.s3.region}.amazonaws.com/${key}`;
}

function cleanupOldFiles() {
  try {
    if (!fs.existsSync(OUTPUT_DIR)) return;
    const files = fs.readdirSync(OUTPUT_DIR)
      .map(f => ({ name: f, time: fs.statSync(path.join(OUTPUT_DIR, f)).mtimeMs }))
      .sort((a, b) => b.time - a.time);

    if (files.length > MAX_LOCAL_FILES) {
      for (const file of files.slice(MAX_LOCAL_FILES)) {
        fs.unlinkSync(path.join(OUTPUT_DIR, file.name));
      }
    }
  } catch (err) {
    logger.error({ err }, 'Image cleanup error');
  }
}

async function saveLetterImage(orderId, { text, style, recipientName, senderName }) {
  ensureOutputDir();

  const { canvas } = renderLetterImage({ text, style, recipientName, senderName });

  const filename = `letter-${orderId}-${Date.now()}.png`;
  const filepath = path.join(OUTPUT_DIR, filename);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filepath, buffer);

  // Try S3 upload for public URL (needed by Printful)
  let publicUrl = null;
  try {
    publicUrl = await uploadToS3(buffer, filename);
  } catch (err) {
    logger.error({ err }, 'S3 upload failed, using local path');
  }

  // Cleanup old local files to prevent disk fill
  cleanupOldFiles();

  return {
    filename,
    filepath,
    url: publicUrl || `/output/letters/${filename}`,
    size: buffer.length,
  };
}

module.exports = { renderLetterImage, saveLetterImage, OUTPUT_DIR };
