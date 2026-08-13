# Accounts & Secrets Checklist

Every external account the Nexpert stack depends on, targeting the Cloudflare-first full-cloud migration (see [`CLOUDFLARE-MIGRATION-START-HERE.md`](CLOUDFLARE-MIGRATION-START-HERE.md)).

**Status as of 2026-04-20.**

Legend:
- ✅ already owned
- ➕ need to create (free tier)
- ⛔ intentionally skipping — will decommission if ever spun up
- ⏸ defer — sign up later (launch / post-revenue)

## Priority 1 — Needed now to start P0–P2

| Service | Status | Purpose | Env vars / where recorded |
|---|---|---|---|
| Cloudflare | ✅ | Domain `nexpert.co.nz`, DNS, Pages, Workers, D1, KV, R2, Email Routing, WAF | `CLOUDFLARE_ACCOUNT_ID` + Wrangler API token (local). Enable Workers/Pages/D1 inside existing account — no new signup. |
| Supabase (free tier) | ➕ | Interim Postgres before D1 migration at P3–P4 (and possibly permanent if hybrid is chosen) | `DATABASE_URL` → `api/.env` |
| Google AI Studio | ➕ | Gemini primary AI provider | `GEMINI_API_KEY`, `GEMINI_CHAT_MODEL`, `GEMINI_STRATEGIC_MODEL` |

## Priority 2 — Needed before P4 (Worker auth/users live)

| Service | Status | Purpose | Env vars |
|---|---|---|---|
| Stripe | ➕ | Subscriptions (Premium/Family) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PREMIUM_PRICE_ID`, `STRIPE_FAMILY_PRICE_ID` |
| Resend | ➕ | Transactional email from Worker (welcome, verification, password reset, GDPR) | `RESEND_API_KEY`, `FROM_EMAIL` |
| Google Cloud Console | ➕ | OAuth client for Sign-in-with-Google | `GOOGLE_CLIENT_ID` (frontend + backend must match), `GOOGLE_CLIENT_SECRET` |

## Priority 3 — Optional / defer

| Service | Status | Purpose | Env vars |
|---|---|---|---|
| OpenAI | ⏸ | AI fallback | `OPENAI_API_KEY`, `OPENAI_CHAT_MODEL` |
| Anthropic Console | ⏸ | AI fallback (Claude) | `CLAUDE_API_KEY`, `CLAUDE_MODEL` |
| PayPal Business | ⏸ | Alternative payments | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_PREMIUM_PLAN_ID`, `PAYPAL_FAMILY_PLAN_ID` |
| Apple Developer ($99/yr) | ⏸ | Sign-in-with-Apple | `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`, `VITE_APPLE_REDIRECT_URI` |
| Sentry | ⏸ | Error tracking (P5) | `SENTRY_DSN` |
| Loops.so | ⏸ | Marketing email sequences (post-launch) | `LOOPS_API_KEY` |
| UptimeRobot | ⏸ | Uptime monitoring (free) | — |
| Chatwoot | ⏸ | Self-hosted support inbox (post-launch) | — |
| Cloudflare Email Routing | ➕ enable | Inbound `support@` / `noreply@` forwarding | DNS-only; no secret. Part of Cloudflare account, not a new signup. |

## Intentionally skipping

| Service | Why |
|---|---|
| Vercel | ⛔ Going direct to Cloudflare Pages at P1 — no interim host needed since no existing frontend deploy. |
| Upstash Redis | ⛔ Cloudflare KV replaces it from P4/P5 onwards. Don't sign up. |
| Render | ⛔ Workers replace the API; `render.yaml` moved to `docs/archive/`. Don't sign up. |

## Frontend env (Cloudflare Pages)

- `VITE_API_URL` — Worker URL (e.g. `https://api.nexpert.co.nz`) once P2 ships
- `VITE_GOOGLE_CLIENT_ID` — must match backend
- `VITE_APPLE_CLIENT_ID`, `VITE_APPLE_REDIRECT_URI` — only if Apple is shipped

## Backend env (Cloudflare Worker secrets)

Set via `cd workers && npx wrangler secret put <NAME>`:

- `JWT_SECRET`, `FRONTEND_URL`
- `ENCRYPTION_KEY` — AES-256-GCM key for SMTP passwords and MFA seeds (`openssl rand -hex 32`). Rotating it makes existing stored SMTP passwords and TOTP enrolments unreadable, so re-enter them after a rotation.
- `RESEND_API_KEY`, `FROM_EMAIL`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_*_PRICE_ID`
- `GEMINI_API_KEY` (+ `OPENAI_API_KEY`, `CLAUDE_API_KEY` when added)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `SENTRY_DSN` (when added)

D1 binding (non-secret, in `workers/wrangler.toml`): `database_id` returned by `wrangler d1 create nexpert-db` (part of P3).

## Signup order Lawrence should follow

**This week (to start P0–P2):**
1. Supabase — free, GitHub sign-in; create project in Sydney/Singapore region
2. Google AI Studio — free, get Gemini API key
3. *(Cloudflare Pages and Workers are enabled inside your existing Cloudflare account — no new signup.)*

**Before P4 (Worker auth deploy):**
4. Stripe — requires business/tax info; start early
5. Resend — free tier 100 emails/day; verify domain
6. Google Cloud Console — OAuth consent screen + Web client ID

**Skip entirely:** Vercel, Upstash, Render.

**Defer until launch:** OpenAI, Anthropic, PayPal, Apple, Sentry, Loops, UptimeRobot, Chatwoot.
