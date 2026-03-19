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
    assert.strictEqual(premium.payg.pricePerLetter, 500);  // $5
  });

  it('should have inmate subscription tiers', () => {
    const { inmate } = config.subscriptionTiers;
    assert.ok(inmate.basic);
    assert.ok(inmate.standard);
    assert.ok(inmate.payg);
  });

  it('should have correct inmate pricing', () => {
    const { inmate } = config.subscriptionTiers;
    assert.strictEqual(inmate.basic.price, 2000);        // $20
    assert.strictEqual(inmate.standard.price, 4000);     // $40
    assert.strictEqual(inmate.payg.pricePerLetter, 500); // $5
  });

  it('should have correct letter counts', () => {
    const { premium, inmate } = config.subscriptionTiers;
    assert.strictEqual(premium.starter.letters, 50);
    assert.strictEqual(premium.growth.letters, 200);
    assert.strictEqual(premium.pro.letters, 500);
    assert.strictEqual(inmate.basic.letters, 6);
    assert.strictEqual(inmate.standard.letters, 15);
  });
});
