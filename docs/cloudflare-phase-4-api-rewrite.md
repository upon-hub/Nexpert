# Phase 4 – Rewrite Core API in Workers

**Goal**: Worker-native API with auth and users on D1; remaining route groups stubbed (501) until ported or proxied to legacy API.

---

## What’s implemented

| Route group | Status | Notes |
|-------------|--------|------|
| `GET /health` | Done | No DB. |
| `GET /api/universities` | Done | Static list (can move to KV/D1). |
| `POST /api/auth/register` | Done | D1 + bcryptjs + jose; creates user, user_settings, user_referrals. |
| `POST /api/auth/login` | Done | D1 + bcrypt; returns JWT and sets cookie. |
| `GET /api/users/me` | Done | Requires auth; returns current user. |
| `* /api/subscriptions` | Stub | 501 + `X-Legacy-API` header. |
| `* /api/referrals` | Stub | 501. |
| `* /api/coupons` | Stub | 501. |
| `* /api/profiles` | Stub | 501. |
| `* /api/ai` | Stub | 501. |
| `* /api/paypal` | Stub | 501. |
| `* /api/gdpr` | Stub | 501. |

---

## Setup for auth (D1)

1. Create D1 database:
   ```bash
   cd workers
   npx wrangler d1 create nexpert-db
   ```
2. Copy the `database_id` from the output into `workers/wrangler.toml`:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "nexpert-db"
   database_id = "<paste-id-here>"
   ```
3. Run migrations:
   ```bash
   npx wrangler d1 execute nexpert-db --remote --file=./migrations/0000_initial.sql
   ```
4. Set secrets:
   ```bash
   npx wrangler secret put JWT_SECRET
   npx wrangler secret put FRONTEND_URL   # optional; for stub X-Legacy-API
   ```

---

## Local dev

```bash
cd workers
npm run dev
```

- Local D1 is used when you run `wrangler dev` (no need for remote DB).
- Apply migrations to local D1: `npx wrangler d1 execute nexpert-db --local --file=./migrations/0000_initial.sql`.

---

## Next steps (incremental port)

- Port **profiles** (CRUD with D1), then **subscriptions** (Stripe/PayPal + D1), then **ai** (Gemini proxy + usage in D1).
- Option: add a **proxy** path in the Worker for any route that returns 501, forwarding to Render so the frontend can call a single origin until all routes are ported.

---

*Previous: [Phase 3 – Data migration design](./cloudflare-phase-3-data-migration.md)*  
*Next: [Phase 5 – Monitoring and email](./cloudflare-phase-5-monitoring-email.md)*
