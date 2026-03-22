# InkSent - Project Status & Plans
## Last Updated: 2026-03-22

---

## CURRENT STATE OF THE APP

**InkSent** is a full-featured web app for generating, ordering, and delivering handwritten-style letters and cards.

### Tech Stack
- **Backend**: Node.js + Express (`src/server.js`)
- **Database**: PostgreSQL 16+ (`src/db/init.js`)
- **Frontend**: HTML/SPA with "LetterBridge" white-label section
- **Image Generation**: Node.js Canvas (renders handwritten effect)
- **Deployment Target**: Railway.app

### External Services
| Service | Purpose |
|---------|---------|
| **Stripe** | Payment processing, subscriptions, webhooks |
| **Printful** | Physical printing and mailing of letters |
| **SendGrid** | Email notifications (welcome, order confirm, shipping) |
| **AWS S3** | Stores rendered letter images (PNG) for Printful |
| **Sentry** | Error monitoring |

### Current Service Types
1. **Premium** (general users): $99-$499/mo (50-500 letters), $5/letter pay-as-you-go
2. **Inmate** (incarcerated populations): $20-$40/mo (6-15 letters), $5/letter pay-as-you-go

### API Routes
```
/api/auth/           → Signup, login, password reset
/api/letters/        → Letter generation & preview
/api/orders/         → Create/retrieve orders (triggers Printful)
/api/subscriptions/  → Subscription management
/api/webhooks/stripe → Stripe webhook handler
/api/admin/          → Admin stats, order/user management
/api/contacts/       → Address book CRUD + CSV import
/api/signatures/     → Saved signature templates
/api/drafts/         → Save draft letters
/api/scheduled/      → Schedule letters for future dates
/api/cards/          → Greeting card templates by occasion
/health              → Service health check
```

### Database Tables (9 total)
- `users` - email, password hash, service_type (premium/inmate), stripe_customer_id, role
- `subscriptions` - active/canceled tiers, letters_remaining, renewal dates
- `orders` - recipients, letter text, status (pending→processing→printed→shipped→delivered)
- `letter_history` - renders and variations for archival
- `contacts` - saved recipient addresses
- `signatures` - saved signature templates
- `drafts` - saved letter drafts
- `scheduled_sends` - future/recurring letter sends
- `card_templates` - predefined card occasions and default text

### Key Source Files
```
src/server.js                        → Express app entry point
src/config.js                        → Configuration & pricing tiers
src/db/init.js                       → Database schema
src/services/letterService.js        → Letter data generation
src/services/imageService.js         → Canvas rendering (handwriting effect)
src/services/stripeService.js        → Payment integration
src/services/subscriptionService.js  → Subscription lifecycle
src/services/printfulService.js      → Print fulfillment
src/services/orderService.js         → Order lifecycle
src/services/emailService.js         → Email via SendGrid
src/routes/                          → All API endpoint handlers
```

### Security
- JWT tokens (7-day expiry), bcryptjs password hashing
- Helmet for HTTP headers, CORS, rate limiting
- Rate limiting: auth (20 req/15min), general API (60 req/min)

---

## DEPLOYMENT STATUS

### Railway Issue (UNRESOLVED)
- **Problem**: Railway is building a DIFFERENT project (Next.js + Prisma) instead of this Express app
- **Fix needed**: Go to Railway dashboard → Service Settings → Source → make sure it's connected to the correct `handwritten-letter` GitHub repo
- The app has a `railway.toml` file that should work once the correct repo is connected

---

## NEW FEATURE: SOLDIER SERVICE (NOT YET IMPLEMENTED)

### Goal
Fork/extend the brand for **soldiers** — allow soldiers to receive handwritten letters at the cheapest possible price.

### Cost Analysis
| Cost Component | Per Letter | Notes |
|---|---|---|
| Printful printing + mailing | ~$2-4 | Biggest cost, unavoidable |
| Stripe fees | 2.9% + $0.30 | Per charge |
| S3 storage | Pennies | Negligible |
| SendGrid | Free tier | Negligible |

### Proposed Soldier Pricing (CHEAPEST OPTIONS)
1. **Subsidized tier**: $2-3/letter (near cost, absorb margin)
2. **Nonprofit/donation model**: Civilians sponsor letters for soldiers (pay-it-forward)
3. **Bulk subscription**: $15/mo for 10 letters ($1.50/letter to user)
4. **Free tier with sponsors**: Partner with veteran orgs (USO, Operation Gratitude)

### Proposed Implementation Plan
1. Add `soldier` as a third `service_type` in `src/config.js` alongside `premium` and `inmate`
2. Add soldier-specific pricing tiers:
   - **Basic**: ~$15/mo → 10 letters
   - **Pay-as-you-go**: ~$2-3/letter
3. Update database schema to support `soldier` service type in `users.service_type`
4. Add soldier-specific routes and subscription logic
5. Add military-themed paper/card templates (patriotic, camo, etc.)
6. Consider a "sponsor a soldier" donation flow

### Branch for Development
- **Branch name**: `claude/handwritten-letter-services-uCnAt`
- All soldier service changes go on this branch

---

## TODO - REMAINING WORK
- [ ] Add soldier service type to `src/config.js`
- [ ] Add soldier pricing tiers (subscription + pay-as-you-go)
- [ ] Update database schema (`src/db/init.js`) for soldier service type
- [ ] Add soldier-specific routes and subscription logic
- [ ] Add military-themed card/letter templates
- [ ] Fix Railway deployment (connect correct repo)
- [ ] Commit and push all changes to `claude/handwritten-letter-services-uCnAt`
- [ ] Decide final pricing for soldier tier
- [ ] Explore nonprofit/sponsor model for free letters to soldiers
