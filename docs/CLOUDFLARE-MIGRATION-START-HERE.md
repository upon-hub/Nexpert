# Cloudflare Migration – Start Here

**Plan summary and how to run each phase.** All code and docs are already in this repo; follow the steps below to execute P0 → P6.

> **Before you start:** see [`ACCOUNTS.md`](ACCOUNTS.md) for the full accounts & secrets checklist (what to sign up for, what env vars go where).

---

## What’s the plan?

| Phase | What it is | Outcome |
|-------|------------|---------|
| **P0** | DNS and edge on Cloudflare only | Domain, DNS, SSL, WAF on Cloudflare. Nothing deployed yet — start directly on Cloudflare at P1/P2. |
| **P1** | Frontend on Cloudflare Pages | React app on Pages + CDN; API still on Render. |
| **P2** | PoC Worker (health + universities) | One Worker with `/health` and `/api/universities`; validate Workers runtime. |
| **P3** | Data migration design | D1 schema and migration strategy; optional D1 DB + migration SQL. |
| **P4** | Core API in Workers | Auth (register/login) + users/me on Worker + D1; other routes stubbed (501). |
| **P5** | Monitoring and email | Cloudflare analytics + optional Sentry; inbound Email Routing; outbound via Resend. |
| **P6** | Decommission legacy | Turn off Render/Supabase/Upstash; update docs to “Cloudflare stack”. |

---

## Is the code ready?

Yes.

- **Worker app**: `workers/` — Hono app with `/health`, `/api/universities`, `/api/auth/register`, `/api/auth/login`, `GET /api/users/me`, and stubs for subscriptions, profiles, ai, paypal, gdpr, referrals, coupons.
- **D1 schema**: `workers/migrations/0000_initial.sql` — SQLite schema aligned with your Postgres.
- **Docs**: Each phase has a dedicated doc in `docs/` (see table below).

You can start P0 immediately (no code changes). P1 is config-only. P2–P4 use the existing Worker; you only configure (D1, secrets, deploy).

---

## How to implement (your steps)

### P0 – DNS and edge protection

**Doc:** [docs/cloudflare-phase-0-dns-edge.md](cloudflare-phase-0-dns-edge.md)

1. Add your site in [Cloudflare Dashboard](https://dash.cloudflare.com) (e.g. `nexpert.co.nz`).
2. At your domain registrar, switch nameservers to the two Cloudflare nameservers.
3. In Cloudflare: **SSL/TLS** → Full or Full (strict); **Security** → enable WAF/Bot Fight Mode if desired.
4. No existing frontend/API deployments — DNS records for `www` and `api` will be added during P1 (Pages) and P2 (Worker).
5. Verify: open your site and `https://api.yourdomain/health` (or current API URL).

No repo changes required.

---

### P1 – Frontend to Cloudflare Pages

**Doc:** [docs/cloudflare-pages-setup.md](cloudflare-pages-setup.md)

1. In Cloudflare: **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → select your repo.
2. Build: **Build command** = `npm run build`, **Build output directory** = `dist`, **Root** = (blank).
3. Add env vars: `VITE_API_URL` = your Worker URL once P2 ships (e.g. `https://api.nexpert.co.nz`), plus any other `VITE_*` from your app. For the initial P1 deploy, leave `VITE_API_URL` pointing at the temporary local/dev API URL until P2.
4. Deploy; then add custom domain (e.g. `www.nexpert.co.nz`) under **Custom domains**.
5. Update `FRONTEND_URL` in the Worker's secrets once P2 is live so CORS works.

---

### P2 – PoC Worker (health + universities)

**Doc:** [docs/cloudflare-phase-2-poc-worker.md](cloudflare-phase-2-poc-worker.md)

1. From repo root: `cd workers && npm install`.
2. Run locally: `npm run dev` → test `http://localhost:8787/health` and `http://localhost:8787/api/universities`.
3. Log in: `npx wrangler login`.
4. Deploy: `npm run deploy`.
5. Optional: add custom domain for the Worker (e.g. `api.nexpert.co.nz`) in **Workers & Pages** → your worker → **Settings** → **Domains**.

No D1 required for P2; health and universities work without a database.

---

### P3 – Data migration design

**Doc:** [docs/cloudflare-phase-3-data-migration.md](cloudflare-phase-3-data-migration.md)

1. Read the doc for Postgres → D1/KV/R2 mapping and “hybrid vs full D1” decision.
2. If you want to use D1 for auth/users (P4):
   - Create DB: `cd workers && npx wrangler d1 create nexpert-db`.
   - Copy the `database_id` into `workers/wrangler.toml`: uncomment the `[[d1_databases]]` block and set `database_id`.
   - Apply schema: `npx wrangler d1 execute nexpert-db --remote --file=./migrations/0000_initial.sql`.

No app code to write; this is design + one-time D1 setup if you proceed to P4.

---

### P4 – Core API in Workers (auth + users)

**Doc:** [docs/cloudflare-phase-4-api-rewrite.md](cloudflare-phase-4-api-rewrite.md)

1. Complete P3 D1 setup (create DB, add binding in `wrangler.toml`, run `0000_initial.sql`).
2. Set secrets: `cd workers && npx wrangler secret put JWT_SECRET` (and optionally `FRONTEND_URL`).
3. Deploy: `npm run deploy`.
4. Test: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/users/me` (with `Authorization: Bearer <token>`).
5. Optionally point frontend `VITE_API_URL` to this Worker (e.g. `https://api.nexpert.co.nz`) so login/register go to the Worker; other routes still 501 until you port or proxy them.

The Worker code is already there; you only configure D1 and secrets.

---

### P5 – Monitoring and email

**Doc:** [docs/cloudflare-phase-5-monitoring-email.md](cloudflare-phase-5-monitoring-email.md)

1. In Cloudflare: enable **Workers Analytics** and **Pages Analytics**.
2. **Email** → **Email Routing**: add inbound addresses (e.g. `support@`, `noreply@`) and forward to your mailbox or an Email Worker.
3. Keep sending transactional email (welcome, password reset) via **Resend** from the Worker; set `RESEND_API_KEY` (and `FROM_EMAIL`) as Worker secrets when you add email sending in the Worker.

---

### P6 – Decommission legacy

**Doc:** [docs/cloudflare-phase-6-decommission.md](cloudflare-phase-6-decommission.md)

1. When the Worker (and optional hybrid Supabase) is stable and frontend uses only Cloudflare + Worker:
   - Stop or delete the Render service.
   - If fully on D1: export Supabase, then remove Supabase project.
   - If you used Upstash: remove Redis usage and delete the Upstash DB.
2. Legacy deployment docs are already archived under [archive/](archive/) — `CLOUD-DEPLOYMENT-GUIDE.md`, `INFRASTRUCTURE-legacy.md`, `DEPLOYMENT-legacy.md`. Update `README.md`, `CLAUDE.md`, and the current `INFRASTRUCTURE.md` stub if any Render/Supabase/Upstash references remain.

---

## Doc index

| Phase | Doc |
|-------|-----|
| P0 | [cloudflare-phase-0-dns-edge.md](cloudflare-phase-0-dns-edge.md) |
| P1 | [cloudflare-pages-setup.md](cloudflare-pages-setup.md) |
| P2 | [cloudflare-phase-2-poc-worker.md](cloudflare-phase-2-poc-worker.md) |
| P3 | [cloudflare-phase-3-data-migration.md](cloudflare-phase-3-data-migration.md) |
| P4 | [cloudflare-phase-4-api-rewrite.md](cloudflare-phase-4-api-rewrite.md) |
| P5 | [cloudflare-phase-5-monitoring-email.md](cloudflare-phase-5-monitoring-email.md) |
| P6 | [cloudflare-phase-6-decommission.md](cloudflare-phase-6-decommission.md) |
| Comparison | [cloudflare-architecture-comparison.md](cloudflare-architecture-comparison.md) (Current vs Full CF vs Hybrid) |

---

## Order to run

- **Safest path:** P0 → P1 → P2 → (P3 + P4) → P5 → P6.
- You can do **P0 and P1** without touching the Worker.
- **P2** needs only `workers/` and `npm run dev` / `npm run deploy` (no D1).
- **P4** (auth/login on Worker) needs **P3** D1 setup first (create DB, run migration, add binding and secrets).

Code is ready; start with P0, then P1, then P2, and continue in order.
