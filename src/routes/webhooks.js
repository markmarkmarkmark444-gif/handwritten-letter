const express = require('express');
const router = express.Router();
const { constructWebhookEvent } = require('../services/stripeService');
const { renewSubscription } = require('../services/subscriptionService');
const { sendEmail } = require('../services/emailService');
const logger = require('../logger');
const db = require('../db');

// Track processed event IDs to prevent duplicate processing
const processedEvents = new Set();
const MAX_EVENTS = 10000;

function markProcessed(eventId) {
  if (processedEvents.size >= MAX_EVENTS) {
    // Evict oldest entries (Set iterates in insertion order)
    const iter = processedEvents.values();
    for (let i = 0; i < 1000; i++) iter.next();
    const remaining = [];
    for (const v of processedEvents) remaining.push(v);
    processedEvents.clear();
    remaining.slice(1000).forEach(v => processedEvents.add(v));
  }
  processedEvents.add(eventId);
}

// Stripe webhook — needs raw body
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    const event = constructWebhookEvent(req.body, sig);

    // Idempotency check — skip already-processed events
    if (processedEvents.has(event.id)) {
      logger.info({ eventId: event.id, type: event.type }, 'Webhook event already processed, skipping');
      return res.json({ received: true, duplicate: true });
    }

    logger.info({ eventId: event.id, type: event.type }, 'Stripe webhook received');

    switch (event.type) {
      // Payment succeeded — renew subscription letters for the new billing period
      case 'invoice.payment_succeeded': {
        const subscriptionId = event.data.object.subscription;
        if (subscriptionId) {
          const sub = await renewSubscription(subscriptionId);
          if (sub) {
            const user = await db.query('SELECT email, full_name FROM users WHERE id = $1', [sub.user_id]);
            if (user.rows[0]) {
              sendEmail(
                user.rows[0].email,
                'Your InkSent subscription has renewed',
                `<h2>Subscription Renewed</h2>
                <p>Hi ${user.rows[0].full_name},</p>
                <p>Your subscription has been renewed. You now have <strong>${sub.letters_remaining}</strong> letters available for this billing period.</p>
                <p>Happy writing!</p>`
              ).catch(() => {});
            }
          }
        }
        break;
      }

      // Payment failed — mark subscription and notify user
      case 'invoice.payment_failed': {
        const subscriptionId = event.data.object.subscription;
        if (subscriptionId) {
          await db.query(
            "UPDATE subscriptions SET status = 'past_due', updated_at = NOW() WHERE stripe_subscription_id = $1",
            [subscriptionId]
          );

          const sub = await db.query('SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1', [subscriptionId]);
          if (sub.rows[0]) {
            const user = await db.query('SELECT email, full_name FROM users WHERE id = $1', [sub.rows[0].user_id]);
            if (user.rows[0]) {
              sendEmail(
                user.rows[0].email,
                'Action Required — Payment Failed',
                `<h2>Payment Failed</h2>
                <p>Hi ${user.rows[0].full_name},</p>
                <p>We were unable to process your subscription payment. Please update your payment method to avoid interruption.</p>
                <p>Your subscription is currently on hold until payment is resolved.</p>`
              ).catch(() => {});
            }
          }
        }
        break;
      }

      // Subscription deleted (canceled at end of period or immediately)
      case 'customer.subscription.deleted': {
        const subId = event.data.object.id;
        const sub = await db.query(
          "UPDATE subscriptions SET status = 'canceled', updated_at = NOW() WHERE stripe_subscription_id = $1 RETURNING user_id",
          [subId]
        );

        if (sub.rows[0]) {
          const user = await db.query('SELECT email, full_name FROM users WHERE id = $1', [sub.rows[0].user_id]);
          if (user.rows[0]) {
            sendEmail(
              user.rows[0].email,
              'Your InkSent subscription has been canceled',
              `<h2>Subscription Canceled</h2>
              <p>Hi ${user.rows[0].full_name},</p>
              <p>Your subscription has been canceled. You can still use any remaining letters in your current period.</p>
              <p>You can resubscribe anytime from your dashboard, or send letters at $5 each with pay-as-you-go.</p>`
            ).catch(() => {});
          }
        }
        break;
      }

      // Subscription updated — handle status transitions
      case 'customer.subscription.updated': {
        const sub = event.data.object;
        const previousStatus = event.data.previous_attributes?.status;

        if (sub.status === 'past_due') {
          await db.query(
            "UPDATE subscriptions SET status = 'past_due', updated_at = NOW() WHERE stripe_subscription_id = $1",
            [sub.id]
          );
        } else if (sub.status === 'active' && previousStatus === 'past_due') {
          // Payment recovered — reactivate
          await db.query(
            "UPDATE subscriptions SET status = 'active', updated_at = NOW() WHERE stripe_subscription_id = $1",
            [sub.id]
          );

          const localSub = await db.query('SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1', [sub.id]);
          if (localSub.rows[0]) {
            const user = await db.query('SELECT email, full_name FROM users WHERE id = $1', [localSub.rows[0].user_id]);
            if (user.rows[0]) {
              sendEmail(
                user.rows[0].email,
                'Payment recovered — subscription reactivated',
                `<h2>You're Back!</h2>
                <p>Hi ${user.rows[0].full_name},</p>
                <p>Your payment has been processed successfully and your subscription is active again.</p>`
              ).catch(() => {});
            }
          }
        }
        break;
      }
    }

    markProcessed(event.id);
    res.json({ received: true });
  } catch (err) {
    logger.error({ err }, 'Webhook error');
    res.status(400).json({ error: 'Webhook error' });
  }
});

module.exports = router;
