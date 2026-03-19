const { describe, it } = require('node:test');
const assert = require('node:assert');
const { getTierConfig, getPriceForPayg } = require('../src/services/subscriptionService');

describe('subscriptionService', () => {
  describe('getTierConfig', () => {
    it('should find premium starter tier', () => {
      const tier = getTierConfig('premium_starter');
      assert.ok(tier);
      assert.strictEqual(tier.name, 'Starter');
      assert.strictEqual(tier.price, 9900);
    });

    it('should find inmate basic tier', () => {
      const tier = getTierConfig('inmate_basic');
      assert.ok(tier);
      assert.strictEqual(tier.name, 'Basic');
      assert.strictEqual(tier.letters, 20);
    });

    it('should return null for unknown tier', () => {
      const tier = getTierConfig('nonexistent');
      assert.strictEqual(tier, null);
    });
  });

  describe('getPriceForPayg', () => {
    it('should return $5.00 for premium pay-as-you-go', () => {
      assert.strictEqual(getPriceForPayg('premium'), 500);
    });

    it('should return $2.50 for inmate pay-as-you-go', () => {
      assert.strictEqual(getPriceForPayg('inmate'), 250);
    });

    it('should return fallback price for unknown service type', () => {
      assert.strictEqual(getPriceForPayg('unknown'), 1000);
    });
  });
});
