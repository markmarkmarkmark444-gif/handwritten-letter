const form = document.getElementById('letter-form');
const canvas = document.getElementById('letter-canvas');
const ctx = canvas.getContext('2d');
const downloadBtn = document.getElementById('download-btn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    text: document.getElementById('text').value,
    style: document.getElementById('style').value,
    recipientName: document.getElementById('recipientName').value,
    senderName: document.getElementById('senderName').value,
  };

  const res = await fetch('/api/letters/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    alert('Failed to generate letter');
    return;
  }

  const data = await res.json();
  renderLetter(data);
  downloadBtn.classList.remove('hidden');
});

function renderLetter(data) {
  canvas.width = data.width;
  canvas.height = data.height;

  ctx.fillStyle = data.backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPaperLines(data);

  for (const ch of data.characters) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.rotate(ch.rotation);
    ctx.font = `${ch.fontSize}px cursive`;
    ctx.fillStyle = ch.color;
    ctx.fillText(ch.char, 0, 0);
    ctx.restore();
  }
}

function drawPaperLines(data) {
  const lineSpacing = data.style.lineHeight;
  ctx.strokeStyle = '#e0d6c8';
  ctx.lineWidth = 0.5;

  for (let y = 60; y < data.height; y += lineSpacing) {
    ctx.beginPath();
    ctx.moveTo(30, y);
    ctx.lineTo(data.width - 30, y);
    ctx.stroke();
  }
}

downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'handwritten-letter.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});
