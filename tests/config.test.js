const { describe, it } = require('node:test');
const assert = require('node:assert');
const config = require('../src/config');

describe('config', () => {
  it('should have premium subscription tiers', () => {
    const { premium } = config.subscriptionTiers;
    assert.ok(premium.starter);
    assert.ok(premium.growth);
    assert.ok(premium.pro);
    assert.ok(premium.payg);
  });

  it('should have correct premium pricing', () => {
    const { premium } = config.subscriptionTiers;
    assert.strictEqual(premium.starter.price, 9900);   // $99
    assert.strictEqual(premium.growth.price, 24900);    // $249
    assert.strictEqual(premium.pro.price, 49900);       // $499
    assert.strictEqual(premium.payg.pricePerLetter, 1000); // $10
  });

  it('should have inmate subscription tiers', () => {
    const { inmate } = config.subscriptionTiers;
    assert.ok(inmate.basic);
    assert.ok(inmate.premium);
    assert.ok(inmate.payg);
  });

  it('should have correct inmate pricing', () => {
    const { inmate } = config.subscriptionTiers;
    assert.strictEqual(inmate.basic.price, 3900);       // $39
    assert.strictEqual(inmate.premium.price, 7900);     // $79
    assert.strictEqual(inmate.payg.pricePerLetter, 250); // $2.50
  });

  it('should have correct letter counts', () => {
    const { premium, inmate } = config.subscriptionTiers;
    assert.strictEqual(premium.starter.letters, 50);
    assert.strictEqual(premium.growth.letters, 200);
    assert.strictEqual(premium.pro.letters, 500);
    assert.strictEqual(inmate.basic.letters, 20);
    assert.strictEqual(inmate.premium.letters, 50);
  });
});
