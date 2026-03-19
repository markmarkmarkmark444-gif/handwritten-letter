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

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/letters', letterRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

// SPA-style page serving
const pages = ['login', 'signup', 'dashboard', 'compose', 'orders', 'subscriptions', 'profile', 'checkout', 'admin'];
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
