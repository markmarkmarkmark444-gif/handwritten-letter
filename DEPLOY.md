# InkSent Deployment Checklist

Zero to live in one sitting. Follow every step in order.

---

## 1. Railway Setup

- [ ] Create a Railway account at https://railway.app
- [ ] Create a new project
- [ ] Add a **PostgreSQL** plugin (click "New" > "Database" > "PostgreSQL")
- [ ] Add a **Node.js** service (click "New" > "GitHub Repo" > select this repo)
- [ ] Railway auto-detects `railway.toml` — the start command runs `db:init` then `npm start`
- [ ] Note your app URL (e.g. `https://inksent-production.up.railway.app`)

## 2. Environment Variables

Set these in Railway under your service's **Variables** tab:

| Variable | Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Enables production Printful mode |
| `DATABASE_URL` | *(auto-set by Railway)* | Railway provides this when you add PostgreSQL |
| `JWT_SECRET` | `openssl rand -base64 32` | Generate a strong random string |
| `STRIPE_SECRET_KEY` | `sk_live_...` | From Stripe Dashboard > API Keys |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` | Set after creating webhook endpoint (step 3) |
| `SENDGRID_API_KEY` | `SG....` | From SendGrid Settings > API Keys |
| `SENDGRID_FROM_EMAIL` | `hello@inksent.com` | Must be a verified sender |
| `PRINTFUL_API_KEY` | Your Printful API key | From Printful Dashboard > Developer > API |
| `APP_URL` | `https://your-app.up.railway.app` | Your deployed URL, no trailing slash |

## 3. Stripe Webhook Registration

- [ ] Go to https://dashboard.stripe.com/webhooks
- [ ] Click "Add endpoint"
- [ ] Set endpoint URL to `https://your-app.up.railway.app/api/webhooks/stripe`
- [ ] Select these events:
  - `invoice.payment_succeeded`
  - `invoice.payment_failed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
- [ ] Copy the **Signing Secret** (`whsec_...`) and set it as `STRIPE_WEBHOOK_SECRET` in Railway
- [ ] Send a test webhook from the Stripe dashboard to verify it returns 200

## 4. Stripe Products (Optional)

Subscriptions auto-create products via the API using `price_data`, so no manual Stripe product setup is needed. If you prefer pre-created products:

- [ ] Create products in Stripe for each tier (Starter, Growth, Pro, Basic, Standard)
- [ ] Update `src/services/stripeService.js` to use `price` IDs instead of `price_data`

## 5. Printful Account Setup

- [ ] Create a Printful account at https://www.printful.com
- [ ] Go to Dashboard > Developer > API to get your API key
- [ ] For testing: orders are submitted as drafts when `NODE_ENV` is not `production`
- [ ] For production: set `NODE_ENV=production` so orders auto-confirm
- [ ] Printful variant IDs in `src/services/printfulService.js` need to be updated to match your actual Printful product variants

**Important:** Replace `premium_letter_variant` and `standard_letter_variant` in `getVariantForService()` with real Printful variant IDs from your store.

## 6. SendGrid Sender Verification

- [ ] Go to https://app.sendgrid.com/settings/sender_auth
- [ ] Verify your sending domain (recommended) or verify a single sender email
- [ ] The `SENDGRID_FROM_EMAIL` must match a verified sender
- [ ] Test by signing up a new user — you should receive a welcome email

## 7. DNS Configuration (Custom Domain)

- [ ] In Railway, go to your service > Settings > Networking > Custom Domain
- [ ] Add your domain (e.g. `app.inksent.com`)
- [ ] Add the CNAME record Railway provides to your DNS:
  - Type: `CNAME`
  - Name: `app` (or `@` for root)
  - Value: `your-app.up.railway.app`
- [ ] Wait for DNS propagation (usually 5-30 minutes)
- [ ] Railway handles SSL automatically
- [ ] Update `APP_URL` in Railway variables to your custom domain

## 8. Create Admin Account

- [ ] Sign up through the app normally
- [ ] Connect to your Railway PostgreSQL database:
  ```
  railway connect postgres
  ```
- [ ] Promote your user to admin:
  ```sql
  UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
  ```
- [ ] Log out and log back in to get an admin JWT

## 9. Verify Everything Works

- [ ] Visit `https://your-app.up.railway.app/health` — all services should show "connected" or "configured"
- [ ] Sign up a test account
- [ ] Subscribe to a tier
- [ ] Compose and send a test letter
- [ ] Check the admin dashboard at `/admin`
- [ ] Test forgot password flow
- [ ] Verify Stripe webhook by checking Railway logs after a test payment

## 10. Optional: Seed Demo Data

If you want demo accounts for testing:

```bash
railway run npm run db:seed
```

This creates 4 test accounts (password: `demo1234`):
- `alice@business.com` — Premium Pro (admin)
- `bob@startup.io` — Premium Starter
- `carol@family.com` — Inmate Standard
- `dave@letters.org` — Inmate Basic

---

## Estimated Costs

| Service | Cost |
|---|---|
| Railway (Node + Postgres) | ~$5/month |
| Stripe | 2.9% + 30c per transaction |
| SendGrid | Free up to 100 emails/day |
| Printful | Per-order fulfillment cost |
| Domain | ~$12/year |

---

## Troubleshooting

**App won't start:** Check Railway logs. Most common issue is missing environment variables.

**Database errors:** Make sure `DATABASE_URL` is set. Railway should auto-inject it if PostgreSQL plugin is attached to your service.

**Webhook 400 errors:** Verify `STRIPE_WEBHOOK_SECRET` matches the signing secret from your Stripe webhook endpoint. The raw body middleware must parse before the JSON middleware — this is already handled in `server.js`.

**Emails not sending:** Verify your SendGrid sender. Check that `SENDGRID_API_KEY` starts with `SG.` and `SENDGRID_FROM_EMAIL` is verified.

**Printful orders failing:** Replace placeholder variant IDs with real ones from your Printful store. Check that `PRINTFUL_API_KEY` is valid.
