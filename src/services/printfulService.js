const config = require('../config');

async function submitOrder(order) {
  const response = await fetch(`${config.printful.baseUrl}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${config.printful.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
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
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Printful API error: ${response.status} - ${err}`);
  }

  return response.json();
}

async function getOrderStatus(printfulOrderId) {
  const response = await fetch(`${config.printful.baseUrl}/orders/${printfulOrderId}`, {
    headers: { 'Authorization': `Bearer ${config.printful.apiKey}` },
  });

  if (!response.ok) {
    throw new Error(`Printful API error: ${response.status}`);
  }

  return response.json();
}

function getVariantForService(serviceType) {
  // Printful variant IDs for different paper/fulfillment types
  return serviceType === 'premium' ? 'premium_letter_variant' : 'standard_letter_variant';
}

module.exports = { submitOrder, getOrderStatus };
