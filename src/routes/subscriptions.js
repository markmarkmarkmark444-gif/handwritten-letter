const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const config = require('../config');
const logger = require('../logger');
const subscriptionService = require('../services/subscriptionService');
const stripeService = require('../services/stripeService');
const db = require('../db');

router.get('/tiers', (req, res) => {
  const serviceType = req.query.service || 'premium';
  const tiers = config.subscriptionTiers[serviceType];

  if (!tiers) {
    return res.status(400).json({ error: 'Invalid service type' });
  }

  res.json(Object.values(tiers).map(tier => ({
    ...tier,
    displayPrice: tier.price
      ? `$${(tier.price / 100).toFixed(2)}/mo`
      : `$${(tier.pricePerLetter / 100).toFixed(2)}/letter`,
  })));
});

router.get('/current', authenticate, async (req, res) => {
  try {
    const subscription = await subscriptionService.getActiveSubscription(req.user.id);
    if (!subscription) {
      return res.json({ subscription: null });
    }

    const tierConfig = subscriptionService.getTierConfig(subscription.tier_id);
    res.json({ subscription, tier: tierConfig });
  } catch (err) {
    logger.error({ err }, 'Get subscription error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/subscribe', authenticate, async (req, res) => {
  try {
    const { tierId } = req.body;

    if (!tierId) {
      return res.status(400).json({ error: 'Tier ID is required' });
    }

    const tierConfig = subscriptionService.getTierConfig(tierId);
    if (!tierConfig || !tierConfig.price) {
      return res.status(400).json({ error: 'Invalid tier or pay-as-you-go cannot be subscribed' });
    }

    // Prevent duplicate active subscriptions
    const existing = await subscriptionService.getActiveSubscription(req.user.id);
    if (existing) {
      return res.status(409).json({ error: 'You already have an active subscription. Cancel it first before subscribing to a new tier.' });
    }

    const userResult = await db.query('SELECT stripe_customer_id FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];

    let stripeSubscription = null;
    if (user.stripe_customer_id) {
      try {
        stripeSubscription = await stripeService.createSubscription(user.stripe_customer_id, tierId);
      } catch (err) {
        logger.error({ err }, 'Stripe subscription error');
        return res.status(402).json({ error: 'Payment setup failed' });
      }
    }

    const subscription = await subscriptionService.createSubscription(
      req.user.id,
      tierId,
      stripeSubscription?.id || null
    );

    res.status(201).json({
      subscription,
      clientSecret: stripeSubscription?.latest_invoice?.payment_intent?.client_secret,
    });
  } catch (err) {
    logger.error({ err }, 'Subscribe error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/cancel', authenticate, async (req, res) => {
  try {
    const subscription = await subscriptionService.getActiveSubscription(req.user.id);

    if (!subscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    if (subscription.stripe_subscription_id) {
      try {
        await stripeService.cancelSubscription(subscription.stripe_subscription_id);
      } catch (err) {
        logger.error({ err }, 'Stripe cancel error');
      }
    }

    const canceled = await subscriptionService.cancelSubscription(subscription.id);
    res.json(canceled);
  } catch (err) {
    logger.error({ err }, 'Cancel subscription error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
