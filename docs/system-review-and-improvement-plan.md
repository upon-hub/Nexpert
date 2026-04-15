# Nexpert System Integrity Review & Improvement Plan

**Date:** 2026-04-14
**Reviewer:** Claude Code (AI-assisted review)
**Version:** 0.5.0
**Status:** Pre-production

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Current Architecture](#current-architecture)
3. [Part 1: Deployment Blockers (CRITICAL)](#part-1-deployment-blockers-critical)
4. [Part 2: Security Issues (HIGH)](#part-2-security-issues-high)
5. [Part 3: Build & Code Quality (MEDIUM)](#part-3-build--code-quality-medium)
6. [Part 4: Operational Gaps (LOW)](#part-4-operational-gaps-low)
7. [Part 5: Local Ubuntu (ST550) Deployment Checklist](#part-5-local-ubuntu-st550-deployment-checklist)
8. [Part 6: Cloud Hosting Recommendation](#part-6-cloud-hosting-recommendation)
9. [Part 7: Prioritised Improvement Roadmap](#part-7-prioritised-improvement-roadmap)
10. [Part 8: What NOT to Do](#part-8-what-not-to-do)

---

## Executive Summary

Nexpert is a **well-structured, feature-rich SaaS** with multi-provider AI, dual payment gateways (Stripe + PayPal), GDPR compliance, referral system, and strong JWT authentication. The codebase is production-capable but has **6 deployment blockers** and **6 security issues** that must be fixed before real users interact with the system.

**Estimated effort for all critical fixes:** ~5-6 hours
**Current hosting cost:** $0/month (Vercel + ST550 + Supabase + Upstash free tiers)

---

## Current Architecture

| Component | Service | Cost |
|-----------|---------|------|
| Frontend | Vercel free tier | $0 |
| Backend API | ST550 Ubuntu VM + Cloudflare Tunnel | $0 |
| Database | Supabase (PostgreSQL) free tier | $0 |
| Cache | Upstash Redis free tier | $0 |
| DNS/CDN | Cloudflare free plan | $0 |
| Email (transactional) | Resend | Free tier |
| AI | Google Gemini (primary) + OpenAI/Claude fallback | Pay per use |
| Payments | Stripe + PayPal | Per transaction |

---

## Part 1: Deployment Blockers (CRITICAL)

These will cause the app to **not work at all** in production if not fixed.

### 1.1 API URL defaults to localhost:3001 in production builds

- **Files:** `vite.config.ts` (line 21), `services/apiClient.ts` (line 20)
- **Problem:** When `VITE_API_URL` is not set, production builds hardcode `http://localhost:3001/api`. Since the frontend runs in the user's browser (not on your server), all API calls fail silently.
- **Fix:** Change the production fallback to `/api` (relative path). For cross-origin setups (Vercel frontend + ST550 API), set `VITE_API_URL` in Vercel's build environment to `https://api.nexpert.co.nz/api`.
- **Effort:** 30 minutes

### 1.2 SignupWizard bypasses centralised apiClient

- **File:** `components/auth/SignupWizard.tsx` (line 70)
- **Problem:** Uses `fetch('/api/referrals/code/${code}')` directly instead of the centralised `apiClient`. This only works when frontend and API share the same origin (Vite dev proxy). In production with Vercel + ST550 (different origins), this call goes to Vercel's domain which has no `/api` route.
- **Fix:** Replace with `referralsApi.getCodeInfo(code)` from `services/apiClient.ts`.
- **Effort:** 10 minutes

### 1.3 Redis URL defaults to localhost:6379

- **File:** `api/src/config/redis.ts` (line 7)
- **Problem:** With Upstash Redis (remote), the `REDIS_URL` env var must be set. The fallback silently connects to a local Redis that doesn't exist. The AI rate limiter in `rateLimit.ts` fails closed (returns 503), meaning **ALL AI features become unavailable** with no clear error.
- **Fix:** Require `REDIS_URL` in production mode at startup. Throw with a clear error message if missing when `NODE_ENV=production`.
- **Effort:** 15 minutes

### 1.4 No AI provider key validation at startup

- **File:** `api/src/services/eduAiOrchestrator.ts` (lines 131-165)
- **Problem:** The server boots fine with zero AI provider keys configured. Every AI request then fails at runtime with unhelpful errors. The `selectPrimaryProvider()` function falls back to `'gemini'` with an empty API key.
- **Fix:** Add startup check -- if zero AI provider keys are configured, log a clear warning in development and throw in production.
- **Effort:** 30 minutes

### 1.5 Tailwind loaded from CDN in production

- **File:** `index.html` (line 8)
- **Problem:** `<script src="https://cdn.tailwindcss.com">` is the development-only CDN script. Tailwind's docs explicitly state "Do not use the Play CDN in production." It's ~300KB uncompressed, generates styles at runtime, and the importmap (lines 39-50) also loads React/lucide/recharts from esm.sh CDN -- duplicating what Vite already bundles.
- **Fix:** Install `tailwindcss` + `postcss` + `autoprefixer` as devDependencies, create `tailwind.config.js` and `postcss.config.js`, add Tailwind directives to a CSS entry file, and remove the CDN script + importmap from `index.html`.
- **Effort:** 2 hours

### 1.6 No TypeScript type checking in build

- **File:** `package.json` (line 8)
- **Problem:** Build script is just `vite build`. Vite transpiles TypeScript but does **not** type-check. Type errors in components only surface at runtime.
- **Fix:** Change build script to `tsc --noEmit && vite build`. The `tsconfig.json` already has `noEmit: true`.
- **Effort:** 5 minutes

---

## Part 2: Security Issues (HIGH)

Must fix before accepting real users or processing real payments.

### 2.1 OAuth + Registration not transactional

- **File:** `api/src/routes/auth.ts`
- **Problem:** `createUserForOAuth()` (lines 67-94) and the registration handler (lines 131-209) perform three separate DB queries: INSERT user, INSERT user_settings, INSERT user_referrals. If any middle query fails, orphaned records remain.
- **Fix:** Wrap in `withTransaction()` from `api/src/config/database.ts` (already exists, lines 31-46). Keep email sends and referral tracking outside the transaction (they are side effects, not critical).
- **Effort:** 1 hour

### 2.2 Chat history from client not validated

- **File:** `api/src/routes/ai.ts` (line 78)
- **Problem:** The `history` array from `req.body` is passed directly to `chatProxy()` without schema validation. A malicious client could send arbitrary objects as "assistant" messages, potentially injecting prompts.
- **Fix:** Add a Zod schema: `z.array(z.object({ role: z.enum(['user','assistant']), text: z.string().max(4000) })).max(20)`.
- **Effort:** 15 minutes

### 2.3 PayPal capture-order custom_id not validated

- **File:** `api/src/routes/paypal.ts` (line 101)
- **Problem:** `JSON.parse(purchaseUnit.custom_id || '{}')` is used without schema validation. The webhook handlers (line 333) correctly use `webhookCustomDataSchema`, but the direct capture flow does not.
- **Fix:** Apply the same `webhookCustomDataSchema.parse()` to the captured `custom_id` in the capture-order handler.
- **Effort:** 15 minutes

### 2.4 No React Error Boundary

- **Problem:** Zero `ErrorBoundary` references in the codebase. A single unhandled error in any component crashes the entire app with a white screen -- no recovery possible without a page refresh.
- **Fix:** Add an `ErrorBoundary` class component in `AppWrapper.tsx` wrapping `<AppContent />`. Show a friendly error page with a "Refresh" button.
- **Effort:** 30 minutes

### 2.5 No per-account login lockout

- **Current state:** The `authLimiter` in `index.ts` rate-limits to 10 attempts per IP per 15 minutes. This is per-IP, not per-account. An attacker using multiple IPs (botnet, VPN rotation) can brute-force a specific account without hitting the limit.
- **Fix:** Track failed logins per email in Redis. Lock the account temporarily after 10 consecutive failures (e.g., 30-minute lockout). Reset on successful login.
- **Effort:** 2 hours

### 2.6 Legacy authService.ts still exists and is imported

- **Files:** `services/authService.ts`, `App.tsx` (line 7)
- **Problem:** Uses `btoa()` for password "hashing" (line 8) and `localStorage` for user storage. This is the old client-side-only auth system from before the backend was built. `App.tsx` still imports it. While it's only used for the unauthenticated landing page path, its presence is confusing and a security risk if accidentally used for real auth.
- **Fix:** Remove the import from `App.tsx`. Delete or clearly rename `authService.ts` to `legacyMockAuth.ts` to prevent accidental use.
- **Effort:** 1 hour

---

## Part 3: Build & Code Quality (MEDIUM)

### 3.1 Mixing hash and path-based routing

- **File:** `AppWrapper.tsx` (lines 44-165)
- **Problem:** Some routes use paths (`/login`, `/register`, `/privacy`) and others use hashes (`#forgot-password`, `#referrals`, `#pricing`, `#billing`). There is backward-compatibility code to redirect some hash routes to paths.
- **Fix:** Migrate all remaining hash routes to path-based. Update `navigateTo()` and the routing switch.
- **Effort:** 2 hours

### 3.2 No unsubscribe links in email templates

- **File:** `api/src/services/emailService.ts`
- **Problem:** Marketing-adjacent emails (welcome, subscription confirmation, referral rewards) lack mandatory unsubscribe links required by CAN-SPAM and GDPR.
- **Fix:** Add unsubscribe footer to all email templates.
- **Effort:** 1 hour

### 3.3 No health check for Redis or AI providers

- **Current state:** Only `GET /health` exists (checks DB connection)
- **Fix:** Add `/health/redis` and `/health/ai` endpoints for better monitoring.
- **Effort:** 1 hour

### 3.4 No CSRF protection

- **Current state:** Auth tokens are stored in httpOnly cookies with `sameSite: 'lax'`. This provides partial CSRF mitigation for non-GET state-changing requests.
- **Assessment:** `sameSite: 'lax'` is sufficient for most attack vectors since all state-changing operations are POST/PATCH/DELETE. Adding a CSRF token would be defense-in-depth but is not an immediate blocker.
- **Fix (when ready):** Add CSRF token validation for state-changing operations.
- **Effort:** 3 hours

---

## Part 4: Operational Gaps (LOW)

### 4.1 No CI/CD pipeline

- **Current state:** Manual `git push` triggers Vercel/Render auto-deploy, but no testing or linting runs in the pipeline.
- **Fix:** Add GitHub Actions workflow: lint, test (vitest), build, security scan on PR.
- **Effort:** 3 hours

### 4.2 Backup script needs improvements

- **File:** `deploy/backup.sh`
- **Current state:** Daily gzipped PostgreSQL dumps with 7-day retention on the same server.
- **Gaps:** No encryption, no offsite sync, no restore testing, no monitoring if backup fails.
- **Fix:** Add GPG encryption before storage, S3/B2 offsite sync, monthly restore testing.
- **Note:** Since you're using Supabase, their managed backups (daily, 7-day retention) cover the database. The script is primarily useful if you switch to self-hosted PostgreSQL.
- **Effort:** 2 hours

### 4.3 No centralised logging

- **Current state:** PM2 logs on the server, Nginx logs, no aggregation.
- **Fix:** Set up Axiom (free tier: 500MB/month) or Logtail for log aggregation.
- **Effort:** 2 hours

### 4.4 No staging environment

- **Fix:** Create a separate Vercel project + Render/ST550 instance for staging. Deploy on PR, production on merge to main.
- **Effort:** 3 hours

### 4.5 No AI token cost enforcement

- **Current state:** Token usage is tracked in the `ai_usage` table but there's no hard cap on monthly spending per user or globally.
- **Fix:** Add monthly budget check before AI requests. Alert admin when global spend exceeds threshold.
- **Effort:** 4 hours

### 4.6 No periodic cleanup job

- **Problem:** Expired password reset tokens, stale sessions, and old webhook events accumulate in the database.
- **Fix:** Add a cron job (or PM2 cron) to clean up expired data periodically.
- **Effort:** 2 hours

### 4.7 Email service has no retry logic

- **Problem:** If Resend is down during a critical email (welcome, password reset, subscription confirmation), the email is lost silently.
- **Fix:** Add a simple retry queue (3 attempts with exponential backoff).
- **Effort:** 4 hours

---

## Part 5: Local Ubuntu (ST550) Deployment Checklist

Since you're using Supabase + Upstash, the ST550 only runs the API. No local PostgreSQL or Redis needed.

### Pre-deployment code fixes:
- [ ] Fix API URL production fallback (1.1)
- [ ] Fix SignupWizard to use apiClient (1.2)
- [ ] Remove Tailwind CDN, bundle properly (1.5)
- [ ] Add `tsc --noEmit` to build (1.6)
- [ ] Require REDIS_URL in production (1.3)
- [ ] Add AI key startup validation (1.4)
- [ ] Wrap auth flows in transactions (2.1)
- [ ] Add chat history validation (2.2)
- [ ] Add PayPal custom_id validation (2.3)
- [ ] Add React ErrorBoundary (2.4)

### ST550 Setup Steps:

```bash
# Step 1: Ubuntu VM preparation
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs git ufw
sudo npm install -g pm2

# Step 2: Firewall (Cloudflare Tunnel handles HTTP, no ports needed)
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw --force enable

# Step 3: Install and configure Cloudflare Tunnel
# - Install cloudflared
# - Create tunnel: cloudflared tunnel create nexpert-api
# - Route api.nexpert.co.nz -> http://localhost:3001
# - Run as systemd service

# Step 4: Clone and configure
sudo mkdir -p /var/www/nexpert && sudo chown $USER:$USER /var/www/nexpert
cd /var/www/nexpert && git clone <repo> .
cp api/.env.example api/.env
# Edit api/.env with all production secrets (see Environment Variables below)

# Step 5: Build and migrate
cd /var/www/nexpert/api
npm install
npm run build
npm run db:migrate

# Step 6: Start with PM2
pm2 start /var/www/nexpert/deploy/ecosystem.config.js --env production
pm2 save
pm2 startup  # follow instructions to enable on boot

# Step 7: Configure Vercel
# Set VITE_API_URL=https://api.nexpert.co.nz/api in Vercel env vars
# Deploy frontend

# Step 8: Set up monitoring
# UptimeRobot free tier -> monitor https://api.nexpert.co.nz/health
```

### Required Environment Variables (api/.env):

```bash
# Core (mandatory)
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://...@db.xxx.supabase.co:5432/postgres
REDIS_URL=rediss://default:xxx@xxx.upstash.io:6379
JWT_SECRET=<openssl rand -base64 48>
FRONTEND_URL=https://nexpert.co.nz
API_URL=https://api.nexpert.co.nz

# AI (at least one required)
GEMINI_API_KEY=<your key>
# OPENAI_API_KEY=<optional fallback>
# CLAUDE_API_KEY=<optional fallback>

# Payments
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PREMIUM_PRICE_ID=price_...
STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_...
STRIPE_FAMILY_PRICE_ID=price_...
STRIPE_FAMILY_MONTHLY_PRICE_ID=price_...
PAYPAL_CLIENT_ID=<live client ID>
PAYPAL_CLIENT_SECRET=<live secret>
PAYPAL_WEBHOOK_ID=<webhook ID>

# Email
RESEND_API_KEY=re_...
FROM_EMAIL=noreply@nexpert.co.nz

# OAuth
GOOGLE_CLIENT_ID=<your client ID>
APPLE_CLIENT_ID=<your client ID>

# GDPR
PII_ENCRYPTION_KEY=<32-byte hex string>

# Admin
ADMIN_EMAILS=lawrence@nexpert.co.nz
```

### Post-deployment Verification:

- [ ] `curl https://api.nexpert.co.nz/health` returns `{"status":"healthy"}`
- [ ] Register a test account via the Vercel frontend
- [ ] Login and verify JWT cookie is set (check browser DevTools)
- [ ] Test AI chat and strategic plan generation
- [ ] Test Stripe checkout flow (test mode first, then live)
- [ ] Test PayPal order flow (sandbox first, then live)
- [ ] Verify emails arrive (check Resend dashboard)
- [ ] Check PM2 logs for any errors: `pm2 logs nexpert-api`

---

## Part 6: Cloud Hosting Recommendation

### Keep current setup ($0/month) until you have paying customers

Your current architecture is optimal for pre-revenue:

| Component | Service | Cost | Why |
|-----------|---------|------|-----|
| Frontend | Vercel free | $0 | Global CDN, auto-deploy, custom domain |
| API | ST550 + Cloudflare Tunnel | $0 | You own the hardware |
| Database | Supabase free | $0 | 500MB, automated backups, connection pooling |
| Cache | Upstash Redis free | $0 | 10K commands/day |
| DNS/CDN | Cloudflare free | $0 | Tunnel + DNS + basic DDoS protection |
| Monitoring | UptimeRobot free | $0 | Basic uptime alerts |
| **Total** | | **$0/month** | |

### When to upgrade

| Trigger | Action | New Cost |
|---------|--------|----------|
| First paying customer or ST550 unreliable | Add Render Starter for API | +$7/month |
| Hit 500MB database | Upgrade Supabase to Pro | +$25/month |
| Hit 10K Redis commands/day | Upgrade Upstash to Pay-as-you-go | +$10/month |
| Need full server control at scale | Hetzner CX22 (2 vCPU, 4GB RAM) | ~$6/month |

### Scaling path

| Users | Architecture | Monthly Cost |
|-------|-------------|-------------|
| 0-100 | Current (ST550 + free tiers) | $0 |
| 100-500 | Render Starter API + free tiers | $7 |
| 500-1000 | Render + Supabase Pro | $32 |
| 1000-5000 | Render + Supabase Pro + Upstash Pro | $42 |
| 5000+ | Hetzner dedicated or Render Pro | $50-100 |

### Alternative: Hetzner VPS ($6/month)

If ST550 uptime becomes an issue (power outages, ISP), Hetzner CX22 is the cheapest reliable alternative:
- 2 vCPU, 4GB RAM, 40GB SSD
- Your `deploy/setup-vps.sh` script is already designed for this
- Update Cloudflare Tunnel destination -> zero code changes
- Located in Helsinki/Ashburn (pick closest to NZ users -> Ashburn or consider Sydney providers)

### NZ/AU-optimised alternatives

Since your users are in NZ/AU, consider these for lower latency:
- **Vultr Sydney** ($6/month) - Same specs as Hetzner, Sydney datacenter
- **DigitalOcean Sydney** ($6/month) - Similar, Sydney datacenter
- **Binary Lane** (AU-based, from $3.50/month) - Australian provider, Sydney/Melbourne

---

## Part 7: Prioritised Improvement Roadmap

### Phase 1: Must Do Now (before any real users) -- ~5-6 hours

| # | Fix | Effort | Files |
|---|-----|--------|-------|
| 1 | Fix API URL production fallback | 30 min | `vite.config.ts`, `services/apiClient.ts` |
| 2 | Fix SignupWizard hardcoded fetch | 10 min | `components/auth/SignupWizard.tsx` |
| 3 | Remove Tailwind CDN, bundle properly | 2 hrs | `index.html`, `package.json`, new `tailwind.config.js`, `postcss.config.js` |
| 4 | Add React ErrorBoundary | 30 min | `AppWrapper.tsx` |
| 5 | Wrap OAuth + registration in transactions | 1 hr | `api/src/routes/auth.ts` |
| 6 | Add startup check for AI keys + Redis URL | 30 min | `api/src/services/eduAiOrchestrator.ts`, `api/src/config/redis.ts` |
| 7 | Add `tsc --noEmit` to build script | 5 min | `package.json` |
| 8 | Validate chat history + PayPal custom_id | 30 min | `api/src/routes/ai.ts`, `api/src/routes/paypal.ts` |

### Phase 2: Should Do Soon (first month of production) -- ~8 hours

| # | Fix | Effort |
|---|-----|--------|
| 9 | Per-account login lockout (Redis-based) | 2 hrs |
| 10 | Delete/rename legacy authService.ts | 1 hr |
| 11 | Add /health/db and /health/redis endpoints | 1 hr |
| 12 | Add unsubscribe links to email templates | 1 hr |
| 13 | Set up UptimeRobot monitoring | 15 min |
| 14 | Migrate all routes to path-based (remove hash routing) | 2 hrs |

### Phase 3: Nice to Have (when you have revenue) -- ~18 hours

| # | Fix | Effort |
|---|-----|--------|
| 15 | GitHub Actions CI/CD pipeline | 3 hrs |
| 16 | Centralised logging (Axiom free tier) | 2 hrs |
| 17 | Email retry queue | 4 hrs |
| 18 | Staging environment | 3 hrs |
| 19 | AI token cost budgets/enforcement | 4 hrs |
| 20 | Periodic DB cleanup job (expired tokens, stale data) | 2 hrs |

---

## Part 8: What NOT to Do

As a solo pre-revenue founder, avoid these common over-engineering traps:

- **Don't** set up Kubernetes, Docker Swarm, or container orchestration
- **Don't** build multi-region deployment
- **Don't** run local PostgreSQL/Redis on ST550 (you already have Supabase + Upstash)
- **Don't** use Cloudflare Workers yet (the `workers/` directory is Phase 4 stubs only)
- **Don't** pay for Render/Railway/Heroku until ST550 uptime becomes a problem
- **Don't** build custom log aggregation infrastructure
- **Don't** split into microservices
- **Don't** add a load balancer (PM2 fork mode on a single server handles thousands of users)
- **Don't** build a custom monitoring dashboard (UptimeRobot free + PM2 monit is sufficient)

---

## Summary

| Category | Count | Status |
|----------|-------|--------|
| Deployment Blockers | 6 | Must fix before production |
| Security Issues | 6 | Must fix before real users |
| Build/Quality Issues | 4 | Should fix soon |
| Operational Gaps | 7 | Fix when you have revenue |
| **Total effort (Phase 1)** | | **~5-6 hours** |

The system is well-architected and production-capable once these issues are addressed. The current $0/month hosting setup is ideal for the pre-revenue phase. Focus on Phase 1 fixes, deploy to ST550, verify the full user flow, then iterate on Phase 2-3 as the product grows.
