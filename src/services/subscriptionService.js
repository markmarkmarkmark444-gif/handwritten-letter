const db = require('../db');
const config = require('../config');

function getTierConfig(tierId) {
  const allTiers = {
    ...config.subscriptionTiers.premium,
    ...config.subscriptionTiers.inmate,
    ...config.subscriptionTiers.soldier,
  };

  for (const [, tier] of Object.entries(allTiers)) {
    if (tier.id === tierId) return tier;
  }
  return null;
}

async function createSubscription(userId, tierId, stripeSubscriptionId) {
  const tier = getTierConfig(tierId);
  if (!tier) throw new Error(`Unknown tier: ${tierId}`);

  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  const result = await db.query(
    `INSERT INTO subscriptions (user_id, tier_id, stripe_subscription_id, letters_remaining, current_period_start, current_period_end)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [userId, tierId, stripeSubscriptionId, tier.letters || 0, now, periodEnd]
  );
  return result.rows[0];
}

async function getActiveSubscription(userId) {
  const result = await db.query(
    "SELECT * FROM subscriptions WHERE user_id = $1 AND status = 'active' ORDER BY created_at DESC LIMIT 1",
    [userId]
  );
  return result.rows[0];
}

async function decrementLetters(subscriptionId) {
  const result = await db.query(
    `UPDATE subscriptions
     SET letters_remaining = letters_remaining - 1, letters_used = letters_used + 1, updated_at = NOW()
     WHERE id = $1 AND letters_remaining > 0
     RETURNING *`,
    [subscriptionId]
  );
  return result.rows[0];
}

async function cancelSubscription(subscriptionId) {
  const result = await db.query(
    "UPDATE subscriptions SET status = 'canceled', updated_at = NOW() WHERE id = $1 RETURNING *",
    [subscriptionId]
  );
  return result.rows[0];
}

async function renewSubscription(stripeSubscriptionId) {
  const tier = await db.query(
    'SELECT * FROM subscriptions WHERE stripe_subscription_id = $1',
    [stripeSubscriptionId]
  );

  if (!tier.rows[0]) return null;

  const sub = tier.rows[0];
  const tierConfig = getTierConfig(sub.tier_id);
  const periodEnd = new Date();
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  const result = await db.query(
    `UPDATE subscriptions
     SET letters_remaining = $2, letters_used = 0, current_period_start = NOW(), current_period_end = $3, updated_at = NOW()
     WHERE id = $1 RETURNING *`,
    [sub.id, tierConfig?.letters || 0, periodEnd]
  );
  return result.rows[0];
}

function getPriceForPayg(serviceType) {
  const payg = config.subscriptionTiers[serviceType]?.payg;
  return payg?.pricePerLetter || 1000;
}

module.exports = {
  getTierConfig,
  createSubscription,
  getActiveSubscription,
  decrementLetters,
  cancelSubscription,
  renewSubscription,
  getPriceForPayg,
};
