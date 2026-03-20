const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('http');

// Import app without starting the listener
const app = require('../src/server');

let server;
let baseUrl;

function request(method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const opts = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: { 'Content-Type': 'application/json', ...headers },
    };

    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        let parsed;
        try { parsed = JSON.parse(data); } catch { parsed = data; }
        resolve({ status: res.statusCode, body: parsed, headers: res.headers });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

describe('API Integration Tests', () => {
  before(() => {
    return new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(() => {
    return new Promise((resolve) => {
      server.close(resolve);
    });
  });

  describe('Health Check', () => {
    it('GET /health returns status', async () => {
      const res = await request('GET', '/health');
      assert.ok(res.body.status);
      assert.ok(res.body.timestamp);
      assert.ok(res.body.services);
    });
  });

  describe('Public Config', () => {
    it('GET /api/config/public returns config', async () => {
      const res = await request('GET', '/api/config/public');
      assert.strictEqual(res.status, 200);
      assert.ok('plausibleDomain' in res.body);
    });
  });

  describe('Letter Styles', () => {
    it('GET /api/letters/styles returns styles', async () => {
      const res = await request('GET', '/api/letters/styles');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body.styles));
      const ids = res.body.styles.map(s => s.id);
      assert.ok(ids.includes('casual'));
      assert.ok(ids.includes('formal'));
      assert.ok(ids.includes('playful'));
    });
  });

  describe('Letter Generation', () => {
    it('POST /api/letters/generate creates letter data', async () => {
      const res = await request('POST', '/api/letters/generate', {
        text: 'Hello, this is a test letter.',
        style: 'casual',
      });
      assert.strictEqual(res.status, 200);
      assert.ok(res.body.characters);
      assert.ok(res.body.width);
      assert.ok(res.body.height);
    });

    it('POST /api/letters/generate rejects empty text', async () => {
      const res = await request('POST', '/api/letters/generate', { text: '' });
      assert.strictEqual(res.status, 400);
    });
  });

  describe('Subscription Tiers', () => {
    it('GET /api/subscriptions/tiers returns premium tiers', async () => {
      const res = await request('GET', '/api/subscriptions/tiers?service=premium');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 3);
    });

    it('GET /api/subscriptions/tiers returns inmate tiers', async () => {
      const res = await request('GET', '/api/subscriptions/tiers?service=inmate');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.body));
      assert.ok(res.body.length >= 2);
    });

    it('GET /api/subscriptions/tiers rejects invalid service', async () => {
      const res = await request('GET', '/api/subscriptions/tiers?service=invalid');
      assert.strictEqual(res.status, 400);
    });
  });

  describe('Auth — Unauthenticated Access', () => {
    it('GET /api/auth/me returns 401 without token', async () => {
      const res = await request('GET', '/api/auth/me');
      assert.strictEqual(res.status, 401);
    });

    it('POST /api/orders returns 401 without token', async () => {
      const res = await request('POST', '/api/orders', {
        recipientName: 'Test',
        letterText: 'Hello',
      });
      assert.strictEqual(res.status, 401);
    });

    it('GET /api/subscriptions/current returns 401 without token', async () => {
      const res = await request('GET', '/api/subscriptions/current');
      assert.strictEqual(res.status, 401);
    });

    it('GET /api/admin/stats returns 401 without token', async () => {
      const res = await request('GET', '/api/admin/stats');
      assert.strictEqual(res.status, 401);
    });
  });

  describe('Auth — Validation', () => {
    it('POST /api/auth/signup rejects missing fields', async () => {
      const res = await request('POST', '/api/auth/signup', { email: 'test@test.com' });
      assert.strictEqual(res.status, 400);
    });

    it('POST /api/auth/signup rejects short password', async () => {
      const res = await request('POST', '/api/auth/signup', {
        email: 'test@test.com',
        password: '123',
        fullName: 'Test User',
        serviceType: 'premium',
      });
      assert.strictEqual(res.status, 400);
    });

    it('POST /api/auth/signup rejects invalid service type', async () => {
      const res = await request('POST', '/api/auth/signup', {
        email: 'test@test.com',
        password: 'testpass123',
        fullName: 'Test User',
        serviceType: 'invalid',
      });
      assert.strictEqual(res.status, 400);
    });

    it('POST /api/auth/login rejects missing fields', async () => {
      const res = await request('POST', '/api/auth/login', {});
      assert.strictEqual(res.status, 400);
    });

    it('POST /api/auth/forgot-password rejects missing email', async () => {
      const res = await request('POST', '/api/auth/forgot-password', {});
      assert.strictEqual(res.status, 400);
    });
  });

  describe('Static Pages', () => {
    it('GET / returns HTML', async () => {
      const res = await request('GET', '/');
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type'].includes('html'));
    });

    it('GET /login returns HTML', async () => {
      const res = await request('GET', '/login');
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type'].includes('html'));
    });
  });

  describe('LetterBridge Pages', () => {
    it('GET /letterbridge returns HTML (may redirect)', async () => {
      const res = await request('GET', '/letterbridge/');
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type'].includes('html'));
    });

    it('GET /letterbridge/signup returns HTML', async () => {
      const res = await request('GET', '/letterbridge/signup');
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type'].includes('html'));
    });

    it('GET /letterbridge/login returns HTML', async () => {
      const res = await request('GET', '/letterbridge/login');
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type'].includes('html'));
    });

    it('GET /letterbridge/compose returns HTML', async () => {
      const res = await request('GET', '/letterbridge/compose');
      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type'].includes('html'));
    });
  });

  describe('CORS', () => {
    it('responds with CORS headers', async () => {
      const res = await request('GET', '/api/config/public');
      assert.ok(res.headers['access-control-allow-origin']);
    });
  });

  describe('Rate Limiting', () => {
    it('returns rate limit headers on API calls', async () => {
      const res = await request('GET', '/api/letters/styles');
      assert.ok(res.headers['ratelimit-limit'] || res.headers['x-ratelimit-limit']);
    });
  });
});
