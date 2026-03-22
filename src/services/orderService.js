const db = require('../db');
const { generateLetterData } = require('./letterService');
const { saveLetterImage } = require('./imageService');

async function createOrder({ userId, serviceType, recipientName, recipientAddress, letterText, letterStyle, priceCents, itemType, cardOccasion }) {
  const result = await db.query(
    `INSERT INTO orders (user_id, service_type, item_type, card_occasion, recipient_name, recipient_address, letter_text, letter_style, price_cents)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [userId, serviceType, itemType || 'letter', cardOccasion || null, recipientName, recipientAddress, letterText, letterStyle, priceCents]
  );

  const order = result.rows[0];

  // Generate letter image PNG
  const imageResult = saveLetterImage(order.id, {
    text: letterText,
    style: letterStyle,
    recipientName,
    senderName: '',
  });

  // Save render data and image path to letter history
  const renderData = generateLetterData({
    text: letterText,
    style: letterStyle,
    recipientName,
    senderName: '',
  });

  await db.query(
    `INSERT INTO letter_history (user_id, order_id, letter_text, letter_style, recipient_name, render_data)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [userId, order.id, letterText, letterStyle, recipientName, JSON.stringify({ ...renderData, image: imageResult })]
  );

  order.letterImageUrl = imageResult.url;
  return order;
}

async function getOrdersByUser(userId, limit = 50, offset = 0) {
  const result = await db.query(
    'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
    [userId, limit, offset]
  );
  return result.rows;
}

async function getOrderById(orderId, userId) {
  const result = await db.query(
    'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
    [orderId, userId]
  );
  return result.rows[0];
}

async function updateOrderStatus(orderId, status, extra = {}) {
  const sets = ['status = $2', 'updated_at = NOW()'];
  const params = [orderId, status];
  let paramIdx = 3;

  if (extra.trackingNumber) {
    sets.push(`tracking_number = $${paramIdx++}`);
    params.push(extra.trackingNumber);
  }
  if (extra.printfulOrderId) {
    sets.push(`printful_order_id = $${paramIdx++}`);
    params.push(extra.printfulOrderId);
  }

  const result = await db.query(
    `UPDATE orders SET ${sets.join(', ')} WHERE id = $1 RETURNING *`,
    params
  );
  return result.rows[0];
}

async function getAllOrders(limit = 100, offset = 0) {
  const result = await db.query(
    'SELECT o.*, u.email, u.full_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  return result.rows;
}

async function getOrderStats() {
  const result = await db.query(`
    SELECT
      COUNT(*) AS total_orders,
      COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_orders,
      COUNT(CASE WHEN status = 'shipped' THEN 1 END) AS shipped_orders,
      COUNT(CASE WHEN status = 'delivered' THEN 1 END) AS delivered_orders,
      COALESCE(SUM(price_cents), 0) AS total_revenue_cents,
      COUNT(DISTINCT user_id) AS unique_customers
    FROM orders
  `);
  return result.rows[0];
}

module.exports = { createOrder, getOrdersByUser, getOrderById, updateOrderStatus, getAllOrders, getOrderStats };
