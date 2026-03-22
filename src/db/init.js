require('dotenv').config();
const db = require('./index');

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  company_name VARCHAR(255),
  service_type VARCHAR(20) NOT NULL DEFAULT 'premium' CHECK (service_type IN ('premium', 'inmate', 'soldier')),
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  stripe_customer_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  tier_id VARCHAR(50) NOT NULL,
  stripe_subscription_id VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'paused')),
  letters_remaining INTEGER NOT NULL DEFAULT 0,
  letters_used INTEGER NOT NULL DEFAULT 0,
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  service_type VARCHAR(20) NOT NULL CHECK (service_type IN ('premium', 'inmate', 'soldier')),
  item_type VARCHAR(20) NOT NULL DEFAULT 'letter' CHECK (item_type IN ('letter', 'card')),
  card_occasion VARCHAR(50),
  recipient_name VARCHAR(255) NOT NULL,
  recipient_address TEXT,
  letter_text TEXT NOT NULL,
  letter_style VARCHAR(50) NOT NULL DEFAULT 'casual',
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'printed', 'shipped', 'delivered', 'canceled')),
  printful_order_id VARCHAR(255),
  tracking_number VARCHAR(255),
  stripe_payment_id VARCHAR(255),
  price_cents INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS letter_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  letter_text TEXT NOT NULL,
  letter_style VARCHAR(50) NOT NULL,
  recipient_name VARCHAR(255),
  sender_name VARCHAR(255),
  render_data JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_letter_history_user_id ON letter_history(user_id);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_expires ON password_reset_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);

-- Contacts / Address Book
CREATE TABLE IF NOT EXISTS contacts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  email VARCHAR(255),
  phone VARCHAR(50),
  birthday DATE,
  tags TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contacts_user_id ON contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_birthday ON contacts(birthday);

-- Saved Signatures
CREATE TABLE IF NOT EXISTS signatures (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  body TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_signatures_user_id ON signatures(user_id);

-- Drafts
CREATE TABLE IF NOT EXISTS drafts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  recipient_name VARCHAR(255) DEFAULT '',
  recipient_address TEXT DEFAULT '',
  letter_text TEXT DEFAULT '',
  letter_style VARCHAR(50) DEFAULT 'casual',
  item_type VARCHAR(20) DEFAULT 'letter',
  card_occasion VARCHAR(50),
  signature_id INTEGER REFERENCES signatures(id) ON DELETE SET NULL,
  contact_id INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_drafts_user_id ON drafts(user_id);

-- Scheduled Sends
CREATE TABLE IF NOT EXISTS scheduled_sends (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  contact_id INTEGER REFERENCES contacts(id) ON DELETE SET NULL,
  recipient_name VARCHAR(255) NOT NULL,
  recipient_address TEXT,
  letter_text TEXT NOT NULL,
  letter_style VARCHAR(50) DEFAULT 'casual',
  item_type VARCHAR(20) DEFAULT 'letter',
  card_occasion VARCHAR(50),
  send_date DATE NOT NULL,
  recurring VARCHAR(20) DEFAULT 'none' CHECK (recurring IN ('none', 'yearly')),
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'sent', 'failed', 'canceled')),
  order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scheduled_sends_user_id ON scheduled_sends(user_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_sends_date ON scheduled_sends(send_date);
CREATE INDEX IF NOT EXISTS idx_scheduled_sends_status ON scheduled_sends(status);

-- Greeting card templates
CREATE TABLE IF NOT EXISTS card_templates (
  id SERIAL PRIMARY KEY,
  occasion VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  default_text TEXT NOT NULL,
  style VARCHAR(50) DEFAULT 'formal',
  created_at TIMESTAMP DEFAULT NOW()
);
`;

async function initDatabase() {
  try {
    await db.query(schema);
    console.log('Database schema initialized successfully');
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
    process.exit(1);
  } finally {
    await db.pool.end();
  }
}

if (require.main === module) {
  initDatabase();
}

module.exports = { initDatabase, schema };
