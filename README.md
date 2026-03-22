# Handwritten Letter

A service for creating handwritten-style letters. Generates realistic letter images using Canvas rendering, with support for orders, subscriptions, and print fulfillment via Printful.

## Prerequisites

- Node.js 22+
- PostgreSQL 16+

## Setup

```bash
npm install

# Copy and configure environment variables
cp .env.example .env  # then edit .env with your values

# Initialize the database
npm run db:init

# Optionally seed sample data
npm run db:seed
```

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing auth tokens |
| `STRIPE_SECRET_KEY` | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `SENDGRID_API_KEY` | SendGrid API key for emails |
| `SENDGRID_FROM_EMAIL` | Sender email address |
| `PRINTFUL_API_KEY` | Printful API key for print fulfillment |

## Running

```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

The server starts on `http://localhost:3000` by default.

## API Routes

| Route | Description |
|---|---|
| `POST /api/auth/register` | Register a new user |
| `POST /api/auth/login` | Log in and receive a JWT |
| `GET /api/letters` | List letters |
| `POST /api/letters` | Create a letter |
| `POST /api/orders` | Place an order |
| `GET /api/subscriptions` | List subscriptions |
| `POST /api/webhooks/stripe` | Stripe webhook endpoint |
| `GET /health` | Health check |

## Testing

```bash
npm test
```

## Project Structure

```
src/
  server.js            # Express app entry point
  config.js            # App configuration
  db/                  # Database connection, init, and seed scripts
  middleware/           # Auth and other middleware
  routes/              # API route handlers
  services/            # Business logic (letters, orders, Stripe, Printful, etc.)
  utils/               # Shared utilities
tests/                 # Test files
```

## License

MIT
