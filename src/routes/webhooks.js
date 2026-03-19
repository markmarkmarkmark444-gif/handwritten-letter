const express = require('express');
const router = express.Router();
const { constructWebhookEvent } = require('../services/stripeService');
const { renewSubscription } = require('../services/subscriptionService');
const db = require('../db');

// Stripe webhook — needs raw body
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const event = constructWebhookEvent(req.body, sig);

    switch (event.type) {
      case 'invoice.payment_succeeded': {
        const subscriptionId = event.data.object.subscription;
        if (subscriptionId) {
          await renewSubscription(subscriptionId);
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const subId = event.data.object.id;
        await db.query(
          "UPDATE subscriptions SET status = 'canceled', updated_at = NOW() WHERE stripe_subscription_id = $1",
          [subId]
        );
        break;
      }
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        if (sub.status === 'past_due') {
          await db.query(
            "UPDATE subscriptions SET status = 'past_due', updated_at = NOW() WHERE stripe_subscription_id = $1",
            [sub.id]
          );
        }
        break;
      }
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(400).json({ error: 'Webhook error' });
  }
});

module.exports = router;
