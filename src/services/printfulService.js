const config = require('../config');
const logger = require('../logger');

function isConfigured() {
  return config.printful.apiKey && !config.printful.apiKey.includes('your_printful');
}

async function submitOrder(order) {
  if (!isConfigured()) {
    logger.info({ orderId: order.id, recipient: order.recipient_name }, 'Printful skipped - no API key');
    return { result: { id: null, status: 'skipped' } };
  }

  const orderPayload = {
    recipient: {
      name: order.recipient_name,
      address1: order.recipient_address,
    },
    items: [{
      variant_id: getVariantForService(order.service_type),
      quantity: 1,
      files: [{
        type: 'default',
        url: order.letterImageUrl,
      }],
    }],
    retail_costs: {
      total: (order.price_cents / 100).toFixed(2),
    },
  };

  // In sandbox mode, don't auto-confirm orders so no real charges occur
  if (config.printful.sandbox) {
    orderPayload.confirm = false;
    logger.info({ orderId: order.id }, 'Printful sandbox: submitting order (not confirmed)');
  }

  const response = await fetch(`${config.printful.baseUrl}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.printful.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(orderPayload),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Printful API error: ${response.status} - ${err}`);
  }

  const result = await response.json();

  if (config.printful.sandbox) {
    logger.info({ printfulId: result?.result?.id }, 'Printful sandbox: order created (draft)');
  }

  return result;
}

async function confirmOrder(printfulOrderId) {
  if (!isConfigured()) return { result: { status: 'not_configured' } };

  const response = await fetch(`${config.printful.baseUrl}/orders/${printfulOrderId}/confirm`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${config.printful.apiKey}` },
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Printful confirm error: ${response.status} - ${err}`);
  }

  return response.json();
}

async function getOrderStatus(printfulOrderId) {
  if (!isConfigured()) return { result: { status: 'not_configured' } };

  const response = await fetch(`${config.printful.baseUrl}/orders/${printfulOrderId}`, {
    headers: { 'Authorization': `Bearer ${config.printful.apiKey}` },
  });

  if (!response.ok) {
    throw new Error(`Printful API error: ${response.status}`);
  }

  return response.json();
}

function getVariantForService(serviceType) {
  // Printful variant IDs configured via environment variables
  return serviceType === 'premium'
    ? (config.printful.premiumVariantId || 'premium_letter_variant')
    : (config.printful.standardVariantId || 'standard_letter_variant');
}

function getStatus() {
  return {
    configured: isConfigured(),
    sandbox: config.printful.sandbox,
    baseUrl: config.printful.baseUrl,
  };
}

module.exports = { isConfigured, submitOrder, confirmOrder, getOrderStatus, getStatus };
