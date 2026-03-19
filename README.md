# InkSent

Handwritten letter service that turns digital messages into authentic handwritten letters — printed on premium paper and delivered by mail.

Two service tiers:
- **Premium Business Letters** — Client outreach, thank-you notes, and business correspondence ($99–$499/mo)
- **Inmate Correspondence** — Affordable letters to correctional facilities ($20–$40/mo)

## Tech Stack

- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Payments:** Stripe (subscriptions + pay-as-you-go)
- **Email:** SendGrid
- **Fulfillment:** Printful (print + mail)
- **Image Generation:** node-canvas (server-side PNG rendering)
- **Deployment:** Railway

## Local Development

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Setup

```bash
# Clone and install
git clone <repo-url>
cd handwritten-letter
npm install

# Configure environment
cp .env.example .env
# Edit .env with your local database URL and any API keys

# Initialize database
npm run db:init

# Seed demo data (optional)
npm run db:seed

# Start development server (auto-reload)
npm run dev
```

The app runs at `http://localhost:3000`.

### Demo Accounts

After running `npm run db:seed`, four test accounts are available (password: `demo1234`):

| Email | Role | Plan |
|---|---|---|
| alice@business.com | Admin | Premium Pro (500 letters) |
| bob@startup.io | User | Premium Starter (50 letters) |
| carol@family.com | User | Inmate Standard (15 letters) |
| dave@letters.org | User | Inmate Basic (6 letters) |

## Running Tests

```bash
npm test
```

All tests use Node.js built-in test runner — no additional test framework needed.

## Project Structure

```
src/
  config.js          — Environment config and subscription tier definitions
  server.js          — Express app, middleware, routes, health check
  db/
    index.js         — PostgreSQL connection pool
    init.js          — Database schema (tables + indexes)
    seed.js          — Demo data seeder
  middleware/
    auth.js          — JWT authentication + admin authorization
  routes/
    auth.js          — Signup, login, profile, password reset
    letter.js        — Letter generation + PNG preview
    orders.js        — Order CRUD
    subscriptions.js — Tier listing, subscribe, cancel
    admin.js         — Admin dashboard, order management
    webhooks.js      — Stripe webhook handler
  services/
    emailService.js     — SendGrid email delivery
    imageService.js     — Server-side PNG letter rendering
    letterService.js    — Handwriting data generation
    orderService.js     — Order database operations
    printfulService.js  — Printful API integration
    stripeService.js    — Stripe payment integration
    subscriptionService.js — Subscription logic
  utils/
    variation.js     — Handwriting variation algorithm
public/
  css/style.css      — Global styles + responsive breakpoints
  js/auth.js         — Client-side auth helpers + XSS escaping
  js/analytics.js    — Plausible analytics loader
  *.html             — Frontend pages
```

## API Endpoints

### Auth
- `POST /api/auth/signup` — Create account
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user profile (auth required)
- `PUT /api/auth/profile` — Update profile (auth required)
- `POST /api/auth/forgot-password` — Request password reset
- `POST /api/auth/reset-password` — Reset password with token

### Letters
- `POST /api/letters/generate` — Generate letter rendering data
- `POST /api/letters/preview` — Generate letter as PNG image
- `GET /api/letters/styles` — List handwriting styles

### Orders
- `POST /api/orders` — Create order (auth required)
- `GET /api/orders` — List user's orders (auth required)
- `GET /api/orders/:id` — Get order details (auth required)

### Subscriptions
- `GET /api/subscriptions/tiers` — List pricing tiers
- `GET /api/subscriptions/current` — Current subscription (auth required)
- `POST /api/subscriptions/subscribe` — Subscribe to tier (auth required)
- `POST /api/subscriptions/cancel` — Cancel subscription (auth required)

### Admin
- `GET /api/admin/stats` — Dashboard statistics (admin only)
- `GET /api/admin/orders` — All orders (admin only)
- `PUT /api/admin/orders/:id/status` — Update order status (admin only)
- `GET /api/admin/users` — All users (admin only)

### System
- `GET /health` — Health check (database, Stripe, Printful status)
- `POST /api/webhooks/stripe` — Stripe webhook receiver

## Deployment

See [DEPLOY.md](DEPLOY.md) for the complete deployment checklist.

Quick version:
1. Push to GitHub
2. Create Railway project with PostgreSQL
3. Set environment variables
4. Configure Stripe webhook
5. Verify at `/health`

## License

MIT
