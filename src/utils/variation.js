function applyHandwritingVariation(config) {
  const wobble = config.wobble || 1;

  return {
    offsetX: (Math.random() - 0.5) * wobble,
    offsetY: (Math.random() - 0.5) * wobble,
    rotation: ((Math.random() - 0.5) * wobble * 2 + config.slant) * (Math.PI / 180),
    sizeVariation: (Math.random() - 0.5) * wobble * 0.5,
    spacingVariation: (Math.random() - 0.5) * wobble * 0.3,
  };
}

module.exports = { applyHandwritingVariation };
