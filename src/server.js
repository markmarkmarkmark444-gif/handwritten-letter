require('dotenv').config();
const express = require('express');
const path = require('path');
const config = require('./config');

const authRoutes = require('./routes/auth');
const letterRoutes = require('./routes/letter');
const orderRoutes = require('./routes/orders');
const subscriptionRoutes = require('./routes/subscriptions');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhooks');

const app = express();

// Webhooks need raw body — mount before JSON parser
app.use('/api/webhooks', webhookRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/output', express.static(path.join(__dirname, '..', 'output')));

// Health check
app.get('/health', async (req, res) => {
  const health = { status: 'ok', timestamp: new Date().toISOString(), services: {} };

  // Database
  try {
    const start = Date.now();
    await require('./db').query('SELECT 1');
    health.services.database = { status: 'connected', latencyMs: Date.now() - start };
  } catch (err) {
    health.status = 'degraded';
    health.services.database = { status: 'disconnected', error: err.message };
  }

  // Stripe
  const stripeService = require('./services/stripeService');
  health.services.stripe = {
    status: stripeService.isConfigured() ? 'configured' : 'not_configured',
  };

  // Printful
  const printfulService = require('./services/printfulService');
  health.services.printful = printfulService.getStatus();

  const statusCode = health.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(health);
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

// SPA-style page serving
const pages = ['login', 'signup', 'dashboard', 'compose', 'orders', 'subscriptions', 'profile', 'checkout', 'admin', 'forgot-password', 'reset-password'];
for (const page of pages) {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', `${page}.html`));
  });
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(config.port, () => {
  console.log(`Handwritten Letter service running on port ${config.port}`);
});

module.exports = app;
