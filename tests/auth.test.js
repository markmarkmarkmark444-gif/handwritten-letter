const { describe, it } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const config = require('../src/config');
const { generateToken } = require('../src/middleware/auth');

describe('auth middleware', () => {
  it('should generate a valid JWT token', () => {
    const user = { id: 1, email: 'test@example.com', role: 'user', service_type: 'premium' };
    const token = generateToken(user);

    assert.ok(token);
    const decoded = jwt.verify(token, config.jwtSecret);
    assert.strictEqual(decoded.id, 1);
    assert.strictEqual(decoded.email, 'test@example.com');
    assert.strictEqual(decoded.role, 'user');
  });

  it('should include service type in token', () => {
    const user = { id: 2, email: 'inmate@example.com', role: 'user', service_type: 'inmate' };
    const token = generateToken(user);
    const decoded = jwt.verify(token, config.jwtSecret);

    assert.strictEqual(decoded.serviceType, 'inmate');
  });
});
