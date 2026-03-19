const config = require('../config');

let stripe;
function getStripe() {
  if (!stripe) {
    const Stripe = require('stripe');
    stripe = new Stripe(config.stripe.secretKey);
  }
  return stripe;
}

async function createCustomer(email, name) {
  if (!config.stripe.secretKey || config.stripe.secretKey.includes('your_key_here')) {
    return { id: null };
  }
  return getStripe().customers.create({ email, name });
}

async function createSubscription(customerId, tierId) {
  const tiers = { ...config.subscriptionTiers.premium, ...config.subscriptionTiers.inmate };
  const tier = tiers[tierId.split('_')[1]] || Object.values(tiers).find(t => t.id === tierId);
  if (!tier || !tier.price) {
    throw new Error(`Invalid subscription tier: ${tierId}`);
  }

  return getStripe().subscriptions.create({
    customer: customerId,
    items: [{ price_data: {
      currency: 'usd',
      product_data: { name: `Handwritten Letter - ${tier.name}` },
      unit_amount: tier.price,
      recurring: { interval: tier.interval },
    }}],
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent'],
  });
}

async function createPaymentIntent(amount, customerId, metadata) {
  return getStripe().paymentIntents.create({
    amount,
    currency: 'usd',
    customer: customerId,
    metadata,
  });
}

async function cancelSubscription(subscriptionId) {
  return getStripe().subscriptions.cancel(subscriptionId);
}

function constructWebhookEvent(payload, signature) {
  return getStripe().webhooks.constructEvent(
    payload,
    signature,
    config.stripe.webhookSecret
  );
}

module.exports = {
  createCustomer,
  createSubscription,
  createPaymentIntent,
  cancelSubscription,
  constructWebhookEvent,
};
