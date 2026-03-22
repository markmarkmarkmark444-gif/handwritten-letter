const express = require('express');
const router = express.Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const orderService = require('../services/orderService');
const { sendShippingUpdate } = require('../services/emailService');
const logger = require('../logger');
const db = require('../db');

router.use(authenticate, requireAdmin);

router.get('/stats', async (req, res) => {
  try {
    const stats = await orderService.getOrderStats();
    const userCount = await db.query('SELECT COUNT(*) AS count FROM users');

    res.json({
      totalOrders: parseInt(stats.total_orders),
      pendingOrders: parseInt(stats.pending_orders),
      shippedOrders: parseInt(stats.shipped_orders),
      deliveredOrders: parseInt(stats.delivered_orders),
      totalRevenueCents: parseInt(stats.total_revenue_cents),
      totalRevenue: `$${(parseInt(stats.total_revenue_cents) / 100).toFixed(2)}`,
      uniqueCustomers: parseInt(stats.unique_customers),
      totalUsers: parseInt(userCount.rows[0].count),
    });
  } catch (err) {
    logger.error({ err }, 'Admin stats error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const offset = parseInt(req.query.offset) || 0;
    const orders = await orderService.getAllOrders(limit, offset);
    res.json(orders);
  } catch (err) {
    logger.error({ err }, 'Admin orders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const { status, trackingNumber } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const order = await orderService.updateOrderStatus(
      parseInt(req.params.id),
      status,
      { trackingNumber }
    );

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Send shipping notification
    if (status === 'shipped') {
      const userResult = await db.query('SELECT email FROM users WHERE id = $1', [order.user_id]);
      if (userResult.rows[0]) {
        sendShippingUpdate(userResult.rows[0].email, order).catch(() => {});
      }
    }

    res.json(order);
  } catch (err) {
    logger.error({ err }, 'Admin update order error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const offset = parseInt(req.query.offset) || 0;
    const result = await db.query(
      `SELECT id, email, full_name, company_name, service_type, role, created_at
       FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error({ err }, 'Admin users error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
