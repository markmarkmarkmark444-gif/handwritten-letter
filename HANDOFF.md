# Handwritten Letter Service — Project Handoff

## What This Is

A Next.js 16 app running **two brands** from one codebase:

- **InkSent** (`/`) — B2B handwritten letter service for real estate agents, sales teams, and professionals. Subscription plans at $99/$249/$499 per month.
- **LetterBridge** (`/letterbridge`) — B2C service for sending handwritten letters and greeting cards to loved ones in correctional facilities. Plans at $20/$40/mo or $5 per letter.

Both brands share the same Stripe checkout flow, database, and component library but have distinct color schemes, copy, and pricing.

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Framework    | Next.js 16.2.1 (App Router, Turbopack) |
| Language     | TypeScript 5.9                      |
| Styling      | Tailwind CSS 4.2                    |
| Database     | PostgreSQL via Prisma 7.5           |
| Payments     | Stripe Checkout (test mode)         |
| Hosting      | Railway (Railpack builder)          |

---

## Every File in the Project

```
Configuration
├── package.json              — deps, scripts (dev/build/start/lint)
├── package-lock.json         — lockfile
├── tsconfig.json             — TypeScript config, path alias @/* → ./src/*
├── next.config.ts            — Next.js config (empty/default)
├── postcss.config.mjs        — PostCSS with @tailwindcss/postcss
├── prisma.config.ts          — Prisma config, loads .env.local for DATABASE_URL
├── prisma/schema.prisma      — DB schema (User, Subscription, Order, Letter)
├── start.sh                  — Railway start script (npm run start)
├── .gitignore                — ignores node_modules, .next, .env*, src/generated/prisma
├── .env                      — local Prisma Postgres dev URL (not used in prod)
├── .env.local                — Stripe keys + Railway PostgreSQL URL

Source Code
├── src/app/layout.tsx              — Root layout (InkSent metadata)
├── src/app/page.tsx                — InkSent homepage (hero, how-it-works, pricing, CTA)
├── src/app/globals.css             — Tailwind import + base font styles
├── src/app/api/checkout/route.ts   — POST /api/checkout → creates Stripe session
├── src/app/letterbridge/layout.tsx — LetterBridge metadata
├── src/app/letterbridge/page.tsx   — LetterBridge homepage
├── src/app/letterbridge/cards/page.tsx — Greeting card catalog (7 occasions)
├── src/components/Header.tsx       — Shared nav header (client component)
├── src/components/Footer.tsx       — Shared footer with cross-brand links
├── src/components/PricingCard.tsx   — Pricing card with Stripe checkout (client component)
├── src/lib/brands.ts               — Brand definitions (colors, taglines, paths)
├── src/lib/plans.ts                — All pricing plans (InkSent + LetterBridge)
├── src/lib/cards.ts                — Greeting card definitions (7 occasions)
├── src/lib/prisma.ts               — Prisma client singleton (PrismaPg adapter)
├── src/lib/stripe.ts               — Server-side Stripe client (lazy init)
├── src/lib/stripe-client.ts        — Client-side Stripe.js loader

Generated (gitignored)
├── src/generated/prisma/           — Prisma Client output (generated at build time)
```

---

## Database Schema (PostgreSQL)

Four models in `prisma/schema.prisma`:

- **User** — email, name, brand ("inksent"/"letterbridge"), stripeCustomerId
- **Subscription** — links to User, stripeSubscriptionId, planId, status, period dates
- **Order** — links to User, stripeSessionId, brand, amount (cents), status
- **Letter** — links to User + Order, recipient/sender info, message, cardType, status, trackingId

---

## What Currently Works

1. **Frontend** — Full marketing pages for both brands with responsive layouts
2. **Stripe Checkout** — Clicking any pricing plan creates a Stripe Checkout session (test mode) for subscriptions or one-time payments
3. **Database** — Schema defined and Prisma client generates successfully
4. **Build** — `npm run build` passes cleanly

## What Does NOT Exist Yet

1. **No letter composition UI** — Users can't actually write/submit a letter
2. **No auth** — No login, signup, or session management
3. **No Stripe webhooks** — No `POST /api/webhooks/stripe` to handle payment confirmations and create Orders/Subscriptions in the DB
4. **No letter fulfillment pipeline** — No integration with a print/mail vendor (Lob, Letter, etc.)
5. **No admin dashboard** — No way to view orders or track letter status
6. **No actual database usage** — Prisma client is configured but no API routes read/write to the DB yet
7. **No facility address validation** — LetterBridge mentions it but it's not implemented

---

## Environment Variables Needed in Railway

Set these in the Railway service **Variables** tab:

| Variable | Value | Notes |
|----------|-------|-------|
| `DATABASE_URL` | `postgresql://postgres:JvwRQpRSbPEGRyMvcTImgfRtragHsWZi@caboose.proxy.rlwy.net:53589/railway` | Already exists as a Railway PostgreSQL service — use the internal URL if both are in the same project |
| `STRIPE_SECRET_KEY` | `sk_test_51TCtCwAiKG5qp1Lc...` | Your Stripe test secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_51TCtCwAiKG5qp1Lc...` | Your Stripe test publishable key |

**Important:** Railway does not inject env vars during the build step by default. The Stripe client is already lazily initialized to handle this. The Prisma adapter reads `DATABASE_URL` at runtime.

---

## Railway Deployment Checklist

The service is currently showing **"Unexposed service"** and the last build failed. To get it live:

1. **Add environment variables** — Go to Variables tab, add the three vars above
2. **Expose the service** — Go to Settings → Networking → click "Generate Domain" to get a public `*.up.railway.app` URL
3. **Redeploy** — Trigger a new deployment (Railway may auto-deploy from the push, or click "Deploy" manually)

---

## Next Three Steps to Mail a Real Test Letter

### Step 1: Add Stripe Webhooks + Auth

Build a `POST /api/webhooks/stripe` endpoint to listen for `checkout.session.completed` events. This creates Order records in the database when payments succeed. Add basic auth (NextAuth or Clerk) so users have accounts tied to their orders.

### Step 2: Build the Letter Composition Flow

Create a `/compose` page where authenticated users can:
- Write a message (or pick a greeting card template)
- Enter recipient name + address
- Enter sender name + return address
- Submit → creates a Letter record in the DB with status "queued"

### Step 3: Integrate a Print & Mail API

Sign up for a print-and-mail service like **Lob** (lob.com) or **Letter** (letter.com). Build a background job or API route that:
- Takes queued Letters from the database
- Sends them to the vendor's API for printing and mailing
- Updates the Letter status to "printed" → "mailed" → "delivered" based on webhook callbacks

Once these three steps are done, you can send a real test letter end-to-end.
