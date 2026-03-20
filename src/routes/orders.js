const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const orderService = require('../services/orderService');
const subscriptionService = require('../services/subscriptionService');
const stripeService = require('../services/stripeService');
const { sendOrderConfirmation } = require('../services/emailService');
const { submitOrder } = require('../services/printfulService');
const logger = require('../logger');
const db = require('../db');

router.post('/', authenticate, async (req, res) => {
  try {
    const { recipientName, recipientAddress, letterText, letterStyle, itemType, cardOccasion } = req.body;

    if (!recipientName || !letterText) {
      return res.status(400).json({ error: 'Recipient name and letter text are required' });
    }

    const validItemTypes = ['letter', 'card'];
    const validOccasions = ['birthday', 'christmas', 'mothers_day', 'fathers_day', 'easter', 'thanksgiving', 'thinking_of_you', 'general'];
    const resolvedItemType = validItemTypes.includes(itemType) ? itemType : 'letter';
    const resolvedOccasion = resolvedItemType === 'card' && validOccasions.includes(cardOccasion) ? cardOccasion : null;

    const userResult = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];

    const subscription = await subscriptionService.getActiveSubscription(req.user.id);
    let priceCents = 0;
    let paymentClientSecret = null;

    if (subscription && subscription.letters_remaining > 0) {
      await subscriptionService.decrementLetters(subscription.id);
    } else {
      // Pay-as-you-go
      priceCents = subscriptionService.getPriceForPayg(user.service_type);

      if (user.stripe_customer_id) {
        try {
          const paymentIntent = await stripeService.createPaymentIntent(priceCents, user.stripe_customer_id, {
            userId: String(req.user.id),
            serviceType: user.service_type,
          });
          if (paymentIntent?.client_secret) {
            paymentClientSecret = paymentIntent.client_secret;
          }
        } catch (err) {
          logger.error({ err }, 'Payment error');
          return res.status(402).json({ error: 'Payment failed' });
        }
      }
    }

    const order = await orderService.createOrder({
      userId: req.user.id,
      serviceType: user.service_type,
      recipientName,
      recipientAddress: recipientAddress || '',
      letterText,
      letterStyle: letterStyle || 'casual',
      priceCents,
      itemType: resolvedItemType,
      cardOccasion: resolvedOccasion,
    });

    // Submit to Printful asynchronously
    submitOrder(order).then(async (printfulResult) => {
      if (printfulResult?.result?.id) {
        await orderService.updateOrderStatus(order.id, 'processing', {
          printfulOrderId: String(printfulResult.result.id),
        });
      }
    }).catch((err) => {
      logger.error({ err, orderId: order.id }, 'Printful submission error');
    });

    sendOrderConfirmation(user.email, order).catch(() => {});

    const response = { ...order };
    if (paymentClientSecret) {
      response.paymentClientSecret = paymentClientSecret;
      response.requiresPaymentConfirmation = true;
    }

    res.status(201).json(response);
  } catch (err) {
    logger.error({ err }, 'Create order error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/', authenticate, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = parseInt(req.query.offset) || 0;
    const orders = await orderService.getOrdersByUser(req.user.id, limit, offset);
    res.json(orders);
  } catch (err) {
    logger.error({ err }, 'Get orders error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const order = await orderService.getOrderById(parseInt(req.params.id), req.user.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    logger.error({ err }, 'Get order error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
