# Nexpert — University Admissions Pathway Tracker (NZ/AU)

Two products on one codebase:

1. **Family product** (consumer) — student/parent accounts with AI-driven academic planning, RIASEC + Tahatū assessments, multi-curriculum (NCEA / IB / Cambridge) calibration. Subscription tiers via Stripe + PayPal.
2. **Counsellor product** (B2B2C MVP, the strategic wedge) — school counsellors get a cohort triage dashboard, per-student door status, and AI parent-meeting briefs. Live at `/counsellor`. See `deploy/demo/` for the deployable demo stack.

The product's defensible core is the **deterministic Doors engine** (`api/src/services/doorsStatusEngine.ts`) — 12 admission pathways scored by curriculum-specific thresholds, with required subjects and admission test gates. Pure functions, no AI, fully auditable.

## Quick start

```bash
# Backend API (:3001) — terminal 1
cd api
cp .env.example .env                  # edit DATABASE_URL + JWT_SECRET (≥32 chars)
npm install
npm run demo:reset                    # migrations + door seeds + demo cohort
npm run dev

# Frontend (:3000) — terminal 2
cp .env.example .env.local            # VITE_API_URL=http://localhost:3001/api
npm install
npm run dev
```

- Family product: `http://localhost:3000` — login `admin@nexpert.co.nz / TestPassword123`
- Counsellor product: `http://localhost:3000/counsellor` — login `demo@nexpert.nz / demo`

- Admin console: `http://localhost:3000/admin` — requires an account with the `admin`/`superadmin` role (the seeded `admin@nexpert.co.nz` is `superadmin`)

Minimum env: `DATABASE_URL`, `JWT_SECRET` (≥32 chars), `ENCRYPTION_KEY` (≥32 chars, needed before storing SMTP passwords or MFA seeds), `GEMINI_API_KEY` (placeholder works for counsellor MVP — has deterministic fallback).

## Project layout

```
/                      React 19 + Vite + TypeScript + Tailwind frontend
/components            React components
  /counsellor          Counsellor MVP (cohort, student detail, parent brief)
  /admin              System admin console (users, subscriptions, SMTP, AI models/usage, audit)
  /auth /billing /landing /legal /referral /pathDashboards
/services              Frontend service layer
  counsellorApi.ts     Counsellor API client (opaque token auth)
  apiClient.ts         Consumer JWT-based client
/context               React context (AuthContext for consumer app)
/data                  Static datasets — 76 universities, NZ schools, assessments
/api                   Express + TypeScript backend (ESM)
  /src/routes          auth, ai, profiles, subscriptions, counsellor, …
    /admin             Admin surface: users, subscriptions, email/SMTP, AI governance, audit
  /src/services
    doorsStatusEngine.ts   Pure deterministic engine — the moat
    cohortService.ts       Runs engine across a school cohort
    parentBriefService.ts  Gemini + deterministic fallback
    mfaService.ts          TOTP enrolment/verification, backup codes
    smtpService.ts         Dependency-free SMTP client + encrypted profile storage
    auditService.ts        Admin audit trail
    /ai                    Multi-provider orchestrator (Gemini → OpenAI → Claude) + circuit breaker
  /src/lib             crypto (AES-256-GCM + hashing), totp (RFC 6238), pii (masking/escaping)
  /src/db              Schema, migrations (0001 AI, 0002 doors, 0003 counsellor, 0004 admin), seeds
  /src/middleware      auth (JWT), adminAuth (role + MFA), counsellorAuth (opaque token), rate limit
/deploy
  /demo                One-command Docker stack for the counsellor demo (Postgres + API + nginx)
  /archive             Legacy single-VPS scripts — do not use
/docs                  Cloudflare migration phases + architecture notes
/workers               Cloudflare Workers + D1 — migration target
```

## Key commands

```bash
# Frontend
npm run dev | build | preview

# Backend (cd api)
npm run dev | build | start
npm run db:migrate               # base schema
npm run db:migrate:ai            # AI config tables
npm run db:migrate:doors         # door definitions
npm run db:migrate:counsellor    # counsellor MVP (schools, sessions)
npm run db:migrate:admin         # roles, MFA, audit log, encrypted SMTP, AI quotas
npm run db:seed                  # admin user + base data
npm run db:seed:doors            # 12 doors + ATAR bands
npm run db:seed:demo             # 187-student counsellor demo cohort
npm run demo:reset               # all of the above in order
npm run verify:admin             # end-to-end admin/MFA/PII checks on a throwaway Postgres
```

## Architecture

- **Frontend → backend only** at `VITE_API_URL`. No direct AI calls from the client.
- **AI providers**: Gemini Flash (primary, cheapest) → OpenAI → Claude (fallback chain with circuit breaker in `api/src/services/ai/orchestrator.ts`). Token usage tracked per user per period.
- **Auth**:
  - Consumer app: JWT with bcrypt; `JWT_SECRET` validated at startup (`api/src/config/secrets.ts`). Tokens carry a `tokenVersion` claim checked against the database, so a password change or an admin-forced logout invalidates every outstanding session immediately.
  - Counsellor app: opaque session tokens in `counsellor_sessions`; separate from consumer auth so the surfaces are independent. Only a SHA-256 hash of the token is stored.
  - MFA: TOTP (RFC 6238, `api/src/lib/totp.ts`) with bcrypt-hashed single-use backup codes. Seeds are AES-256-GCM encrypted with `ENCRYPTION_KEY`. Required on admin sessions in production (`REQUIRE_ADMIN_MFA`).
- **Admin surface** (`/api/admin`, UI at `/admin`): roles are `user` → `support` (read-only) → `admin` → `superadmin`, stored in `users.role` and checked per request. `ADMIN_EMAILS` is a migration-time bootstrap only, never an authorization source. Personal data is masked by default; unmasking is an explicit `?reveal=true` recorded in `admin_audit_log` alongside every configuration change.
- **Email**: an admin-configured default SMTP profile wins, then the Resend API, then a redacted dev-mode log. SMTP passwords are encrypted at rest and never returned by the API.
- **Doors engine**: 12 admission pathways defined in `api/src/db/seed/door_definitions.ts`. Status computed per student from projected NCEA Rank Score / IB points / UCAS tariff vs thresholds, required-subject coverage, and admission-test bands (UCAT / ISAT / SAT).
- **Demo cohort**: `api/src/db/seed-demo-cohort.ts` generates 187 realistic NZ students × 26 weeks of `door_status_snapshots` so the timeline UI looks credible the moment a counsellor logs in.
- **Payments**: Stripe primary (subscriptions, webhooks), PayPal secondary.
- **Rate limiting**: 5 AI req/day free, 100/day premium+ (consumer); counsellors unrate-limited at MVP.

## Deployment paths

| Target | When | How |
|---|---|---|
| Local dev | Day-to-day | `npm run dev` per Quick Start above |
| Counsellor demo | Screensharing to a counsellor, or a pilot URL | `./deploy/demo/setup-demo.sh` ([details](deploy/demo/README.md)) |
| Production (target) | Public launch | Cloudflare Pages + Workers + D1 + KV per [`docs/CLOUDFLARE-MIGRATION-START-HERE.md`](docs/CLOUDFLARE-MIGRATION-START-HERE.md) |

Current production database is Postgres (Supabase) and Redis (Upstash) — these stay until the Cloudflare migration reaches P3. The `workers/` directory already contains the Hono-based Worker app and D1 migrations ready for that switch.

## Important conventions

- **TypeScript ESM**: all backend imports use `.js` suffix (TypeScript convention for compiled ESM). Match this in new files.
- **Migrations are transactional**: every migration script wraps SQL in `BEGIN / COMMIT / ROLLBACK`. Do not break this pattern.
- **No JWT fallback secret**: the codebase refuses to start with `JWT_SECRET` < 32 chars. Do not introduce defaults.
- **No mock databases**: the consumer app used to have a `mockDb.ts` LocalStorage layer for prototyping — that's gone. All state goes through the API.
- **Counsellor data isolation**: counsellor endpoints verify the counsellor is assigned to the school containing each student before returning data. Preserve this when adding endpoints.

## Reference docs

- [`README.md`](README.md) — public-facing intro and quick start
- [`CHANGELOG.md`](CHANGELOG.md) — authoritative change history
- [`INFRASTRUCTURE.md`](INFRASTRUCTURE.md) — deployment topology (current + target)
- [`architecture.md`](architecture.md) — full system architecture
- [`deploy/demo/README.md`](deploy/demo/README.md) — counsellor demo runbook + sales script
- [`docs/CLOUDFLARE-MIGRATION-START-HERE.md`](docs/CLOUDFLARE-MIGRATION-START-HERE.md) — phased production deployment
- [`docs/ACCOUNTS.md`](docs/ACCOUNTS.md) — accounts and secrets checklist
- [`docs/doors-implementation.md`](docs/doors-implementation.md) — doors engine design notes
