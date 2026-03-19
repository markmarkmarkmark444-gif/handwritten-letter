require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./index');

const SEED_PASSWORD = 'demo1234';

const seedUsers = [
  {
    email: 'alice@business.com',
    fullName: 'Alice Chen',
    companyName: 'Chen & Associates',
    serviceType: 'premium',
    role: 'admin',
    tier: 'premium_pro',
    letters: 500,
  },
  {
    email: 'bob@startup.io',
    fullName: 'Bob Martinez',
    companyName: 'GrowthCo',
    serviceType: 'premium',
    role: 'user',
    tier: 'premium_starter',
    letters: 50,
  },
  {
    email: 'carol@family.com',
    fullName: 'Carol Johnson',
    companyName: null,
    serviceType: 'inmate',
    role: 'user',
    tier: 'inmate_standard',
    letters: 15,
  },
  {
    email: 'dave@letters.org',
    fullName: 'Dave Williams',
    companyName: null,
    serviceType: 'inmate',
    role: 'user',
    tier: 'inmate_basic',
    letters: 6,
  },
];

async function seed() {
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);
  const now = new Date();
  const periodEnd = new Date(now);
  periodEnd.setMonth(periodEnd.getMonth() + 1);

  for (const user of seedUsers) {
    // Check if user already exists
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [user.email]);
    if (existing.rows.length > 0) {
      console.log(`  Skipping ${user.email} (already exists)`);
      continue;
    }

    const userResult = await db.query(
      `INSERT INTO users (email, password_hash, full_name, company_name, service_type, role)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, role`,
      [user.email, passwordHash, user.fullName, user.companyName, user.serviceType, user.role]
    );
    const created = userResult.rows[0];

    // Create active subscription
    await db.query(
      `INSERT INTO subscriptions (user_id, tier_id, status, letters_remaining, letters_used, current_period_start, current_period_end)
       VALUES ($1, $2, 'active', $3, $4, $5, $6)`,
      [created.id, user.tier, user.letters, Math.floor(Math.random() * 5), now, periodEnd]
    );

    console.log(`  Created ${created.email} (${user.role}, ${user.tier})`);
  }

  // Add a few sample orders for Alice
  const alice = await db.query("SELECT id FROM users WHERE email = 'alice@business.com'");
  if (alice.rows.length > 0) {
    const aliceId = alice.rows[0].id;
    const existingOrders = await db.query('SELECT id FROM orders WHERE user_id = $1', [aliceId]);
    if (existingOrders.rows.length === 0) {
      const sampleOrders = [
        { recipient: 'Sarah Thompson', address: '456 Oak Ave, Chicago IL 60601', text: 'Thank you for your continued partnership. We value your business greatly.', style: 'formal', status: 'delivered' },
        { recipient: 'Michael Park', address: '789 Pine St, San Francisco CA 94102', text: 'Congratulations on the new role! Looking forward to working together.', style: 'casual', status: 'shipped' },
        { recipient: 'Lisa Wong', address: '321 Elm Dr, Austin TX 78701', text: 'Happy holidays! Wishing you and your team a wonderful new year.', style: 'playful', status: 'pending' },
      ];

      for (const order of sampleOrders) {
        await db.query(
          `INSERT INTO orders (user_id, service_type, recipient_name, recipient_address, letter_text, letter_style, status, price_cents)
           VALUES ($1, 'premium', $2, $3, $4, $5, $6, 0)`,
          [aliceId, order.recipient, order.address, order.text, order.style, order.status]
        );
      }
      console.log('  Created 3 sample orders for Alice');
    }
  }

  console.log('\nSeed complete! All accounts use password: ' + SEED_PASSWORD);
  console.log('\nAccounts:');
  console.log('  alice@business.com  — Premium Pro (admin)');
  console.log('  bob@startup.io      — Premium Starter');
  console.log('  carol@family.com    — Inmate Standard');
  console.log('  dave@letters.org    — Inmate Basic');
}

seed()
  .catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => db.pool.end());
