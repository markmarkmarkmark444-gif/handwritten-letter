# CLAUDE.md

## Project Overview

Handwritten Letter — a Node.js/Express service that generates handwritten-style letter images using Canvas rendering, with orders, subscriptions, and print fulfillment via Printful.

## Tech Stack

- **Runtime**: Node.js 22+
- **Framework**: Express 4
- **Database**: PostgreSQL 16+ (via `pg`)
- **Payments**: Stripe
- **Email**: SendGrid
- **Image rendering**: `canvas` (node-canvas)
- **Storage**: AWS S3
- **Print fulfillment**: Printful API
- **Logging**: Pino
- **Monitoring**: Sentry

## Commands

- `npm install` — install dependencies
- `npm start` — run production server (port 3000)
- `npm run dev` — run with auto-reload (`node --watch`)
- `npm test` — run all tests (`node --test tests/*.test.js`)
- `npm run db:init` — initialize database schema
- `npm run db:seed` — seed sample data
- `npm run db:backup` — backup database

## Project Structure

```
src/
  server.js              # Express app entry point
  config.js              # App configuration (env vars)
  logger.js              # Pino logger setup
  db/                    # Database connection (pg), init, seed
  middleware/auth.js      # JWT auth middleware
  routes/                # API route handlers
    auth.js              # Register/login
    letter.js            # Letter CRUD
    orders.js            # Order placement
    subscriptions.js     # Subscription management
    webhooks.js          # Stripe webhooks
    contacts.js, signatures.js, drafts.js, scheduled.js, cards.js, admin.js
  services/              # Business logic
    letterService.js     # Letter generation (Canvas)
    orderService.js      # Order processing
    stripeService.js     # Stripe integration
    subscriptionService.js
    printfulService.js   # Print fulfillment
    emailService.js      # SendGrid emails
    imageService.js      # Image processing
  utils/                 # Shared utilities
tests/                   # Test files (node:test runner)
scripts/                 # Setup and utility scripts
```

## Key Patterns

- JWT-based authentication via `middleware/auth.js`
- Routes are thin — business logic lives in `src/services/`
- Stripe webhooks at `POST /api/webhooks/stripe`
- Environment config loaded via `dotenv` in `src/config.js`
- Tests use Node.js built-in test runner (`node --test`)

## Environment

Requires a `.env` file — copy from `.env.example`. Key vars: `DATABASE_URL`, `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SENDGRID_API_KEY`, `PRINTFUL_API_KEY`.

## Development Setup

- VS Code 1.98.0+ required for Claude Code extension
- Run `scripts/setup-vscode-claude.sh` to install VS Code and Claude Code on Linux
- Claude Code CLI auto-installs the VS Code extension when it detects VS Code
