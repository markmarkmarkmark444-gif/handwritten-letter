require('dotenv').config();
const Sentry = require('@sentry/node');
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const config = require('./config');
const logger = require('./logger');

// Initialize Sentry before anything else
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,
  });
  logger.info('Sentry error monitoring initialized');
}

const authRoutes = require('./routes/auth');
const letterRoutes = require('./routes/letter');
const orderRoutes = require('./routes/orders');
const subscriptionRoutes = require('./routes/subscriptions');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhooks');
const contactRoutes = require('./routes/contacts');
const signatureRoutes = require('./routes/signatures');
const draftRoutes = require('./routes/drafts');
const scheduledRoutes = require('./routes/scheduled');
const cardRoutes = require('./routes/cards');

const app = express();

// Security headers
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for frontend pages
}));

// CORS — allow cross-origin API access
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Trust proxy for Railway / reverse proxy deployments
app.set('trust proxy', 1);

// Webhooks need raw body — mount before JSON parser
app.use('/api/webhooks', webhookRoutes);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/output', express.static(path.join(__dirname, '..', 'output')));

// Rate limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,                   // 20 attempts per window
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,       // 1 minute
  max: 60,                    // 60 requests per minute
  message: { error: 'Too many requests. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiters
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/', apiLimiter);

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

// Public config (safe values only — no secrets)
app.get('/api/config/public', (req, res) => {
  res.json({
    plausibleDomain: config.plausibleDomain || '',
    stripePublishableKey: config.stripe.publishableKey || '',
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/signatures', signatureRoutes);
app.use('/api/drafts', draftRoutes);
app.use('/api/scheduled', scheduledRoutes);
app.use('/api/cards', cardRoutes);

// SPA-style page serving
const pages = ['login', 'signup', 'dashboard', 'compose', 'orders', 'subscriptions', 'profile', 'checkout', 'admin', 'forgot-password', 'reset-password', 'onboarding', 'contacts', 'signatures', 'drafts', 'scheduled', 'cards'];
for (const page of pages) {
  app.get(`/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', `${page}.html`));
  });
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// LetterBridge pages
const lbPages = ['signup', 'login', 'compose', 'onboarding'];
app.get('/letterbridge', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'letterbridge', 'index.html'));
});
for (const page of lbPages) {
  app.get(`/letterbridge/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'letterbridge', `${page}.html`));
  });
}

// LettersForHeroes pages
const lfhPages = ['signup', 'login', 'compose', 'onboarding'];
app.get('/lettersforheroes', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'lettersforheroes', 'index.html'));
});
for (const page of lfhPages) {
  app.get(`/lettersforheroes/${page}`, (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'lettersforheroes', `${page}.html`));
  });
}

// Sentry error handler (must be before global error handler)
if (process.env.SENTRY_DSN) {
  Sentry.setupExpressErrorHandler(app);
}

// Global error handler
app.use((err, req, res, _next) => {
  logger.error({ err, method: req.method, url: req.url }, 'Unhandled error');
  res.status(500).json({ error: 'Internal server error' });
});

// Only start listener when run directly (not when imported for tests)
if (require.main === module) {
  app.listen(config.port, () => {
    logger.info({ port: config.port }, 'Handwritten Letter service running');
  });
}

module.exports = app;
