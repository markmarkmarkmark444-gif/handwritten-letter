const config = require('../config');
const logger = require('../logger');

// Escape HTML entities to prevent injection in email templates
function escHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendEmail(to, subject, html) {
  if (!config.sendgrid.apiKey) {
    logger.info({ to, subject }, 'Email skipped - no API key');
    return { statusCode: 200, skipped: true };
  }

  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.sendgrid.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: config.sendgrid.fromEmail },
      subject,
      content: [{ type: 'text/html', value: html }],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`SendGrid error: ${response.status} - ${err}`);
  }

  return { statusCode: response.status };
}

async function sendOrderConfirmation(email, order) {
  return sendEmail(
    email,
    `Order Confirmed - #${parseInt(order.id)}`,
    `<h2>Your letter order has been confirmed!</h2>
    <p>Order #${parseInt(order.id)}</p>
    <p>Recipient: ${escHtml(order.recipient_name)}</p>
    <p>Status: ${escHtml(order.status)}</p>
    <p>We'll notify you when your letter ships.</p>`
  );
}

async function sendShippingUpdate(email, order) {
  return sendEmail(
    email,
    `Your Letter Has Shipped - #${parseInt(order.id)}`,
    `<h2>Your letter is on its way!</h2>
    <p>Order #${parseInt(order.id)}</p>
    <p>Tracking: ${escHtml(order.tracking_number) || 'Will be available soon'}</p>
    <p>Recipient: ${escHtml(order.recipient_name)}</p>`
  );
}

async function sendWelcomeEmail(email, name) {
  return sendEmail(
    email,
    'Welcome to InkSent!',
    `<h2>Welcome, ${escHtml(name)}!</h2>
    <p>Your account is ready. Start sending beautiful handwritten letters today.</p>`
  );
}

module.exports = { sendEmail, sendOrderConfirmation, sendShippingUpdate, sendWelcomeEmail, escHtml };
