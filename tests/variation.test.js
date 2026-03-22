const { describe, it } = require('node:test');
const assert = require('node:assert');
const { applyHandwritingVariation } = require('../src/utils/variation');

describe('applyHandwritingVariation', () => {
  it('should return all variation properties', () => {
    const config = { wobble: 2, slant: 5 };
    const variation = applyHandwritingVariation(config);

    assert.ok('offsetX' in variation);
    assert.ok('offsetY' in variation);
    assert.ok('rotation' in variation);
    assert.ok('sizeVariation' in variation);
    assert.ok('spacingVariation' in variation);
  });

  it('should produce small variations for low wobble', () => {
    const config = { wobble: 0.1, slant: 0 };
    for (let i = 0; i < 100; i++) {
      const v = applyHandwritingVariation(config);
      assert.ok(Math.abs(v.offsetX) <= 0.1);
      assert.ok(Math.abs(v.offsetY) <= 0.1);
    }
  });

  it('should use default wobble if not provided', () => {
    const config = { slant: 0 };
    const variation = applyHandwritingVariation(config);
    assert.ok(typeof variation.offsetX === 'number');
  });
});
