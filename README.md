<div align="center">

# Nexpert

**University admissions pathway tracker for NZ/AU families and school counsellors.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express)](https://expressjs.com)

</div>

---

## What it is

Nexpert tracks each student's progress against 12 university entry "doors" (admission pathways like UoA Medicine, Otago Health Sciences, AU Group of Eight Engineering, etc.), computing **status** (OPEN / NARROWING / CLOSED) and **trajectory** (STABLE / IMPROVING / AT_RISK / BEHIND) deterministically from their NCEA / IB / Cambridge projections.

Two surfaces share the same engine:

- **Family product** (consumer) — student/parent accounts, RIASEC and Tahatū assessments, AI-generated strategic plans and academic roadmaps. Subscription tiers via Stripe + PayPal.
- **Counsellor product** (B2B2C, MVP) — school careers counsellors get a cohort triage dashboard, per-student door detail with 26-week history, and AI-generated parent-meeting briefs. The wedge for school sales.

## Tech stack

| Layer | What it uses |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, Tailwind, Recharts, react-router-dom 7 |
| Backend | Node 20, Express 4, TypeScript (ESM), `pg` |
| Database | PostgreSQL 16 (Supabase in cloud; native Postgres locally) |
| Cache / rate limit | Redis 7 (Upstash) — optional in dev |
| AI | Google Gemini 2.5 Flash primary, OpenAI / Anthropic Claude as fallback (multi-provider orchestrator with circuit breaker) |
| Payments | Stripe + PayPal |
| Email | Resend (transactional), Loops.so (marketing) |
| i18n | English + Te Reo Māori |

The deterministic doors engine (`api/src/services/doorsStatusEngine.ts`) is pure TypeScript — no AI calls, no DB dependency — so it's fast, cheap, reproducible, and unit-testable.

---

## Quick start (local development)

Prerequisites: Node 20+, PostgreSQL 16+ (or Supabase), npm.

```bash
# 1. Backend API (port 3001)
cd api
cp .env.example .env                # then edit DATABASE_URL + JWT_SECRET (≥32 chars)
npm install
npm run db:migrate                  # base schema
npm run db:migrate:ai               # AI config tables
npm run db:migrate:doors            # door definitions schema
npm run db:migrate:counsellor       # counsellor MVP tables
npm run db:seed                     # seeds admin@nexpert.co.nz / TestPassword123
npm run db:seed:doors               # 12 door definitions + ATAR bands
npm run dev                         # tsx watch — auto-restarts on file change

# 2. Frontend (port 3000), in a separate terminal
cp .env.example .env.local          # set VITE_API_URL=http://localhost:3001/api
npm install
npm run dev
```

Open `http://localhost:3000`. Log in with the seeded test account:
- **Email**: `admin@nexpert.co.nz`
- **Password**: `TestPassword123`

If `npm run db:migrate` fails with `ECONNREFUSED` on port 5432, Postgres isn't running. Start it (`sudo service postgresql start`) and confirm your `DATABASE_URL` matches the credentials you created.

## Running the counsellor demo

This is the **demo-sell-build wedge** — a deployable counsellor product with 187 seeded students and 26 weeks of door-status history, ready to screenshare to NZ school counsellors.

```bash
./deploy/demo/setup-demo.sh         # one-command stack: Postgres + API + nginx via Docker
# → http://localhost:8080/counsellor
# → login: demo@nexpert.nz / demo
```

Full demo runbook, deployment options (Oracle Cloud free tier, Hetzner, DigitalOcean, Azure VM, Cloudflare Pages), and a 12-minute counsellor pitch script: [`deploy/demo/README.md`](deploy/demo/README.md).

If Docker Hub isn't reachable, the same stack runs natively — see the troubleshooting section in that README.

## Project layout

```
/                       React 19 + Vite frontend (entry: index.tsx → AppWrapper.tsx → App.tsx)
/components             React components
  /counsellor           Counsellor MVP (cohort dashboard, student detail, parent brief)
  /auth /billing /landing /legal /referral /admin /pathDashboards
/services               Frontend service layer (apiClient, counsellorApi, geminiService)
/context                React context providers (AuthContext)
/data                   Static data — universities (76), schools, assessments
  /assessments          RIASEC + Tahatū NZ vocational framework
/api                    Express backend
  /src/routes           HTTP routes: auth, ai, profiles, subscriptions, counsellor, …
  /src/services         Doors engine, cohort service, AI orchestrator, parent-brief, etc.
  /src/db               Schema, migrations, seeds
  /src/middleware       JWT auth, counsellor auth, rate limit, error handler
/deploy
  /demo                 One-command Docker stack for the counsellor MVP demo
  /archive              Legacy single-VPS deploy scripts (do not use)
/docs                   Architecture + Cloudflare migration phases
  /archive              Old planning docs and superseded guides
/workers                Cloudflare Workers + D1 — migration target (see docs/CLOUDFLARE-MIGRATION-START-HERE.md)
/locales                i18n (en, mi)
```

## Deployment

Three paths exist depending on what you're shipping:

| Path | When | How |
|---|---|---|
| **Local dev** | Day-to-day development | `npm run dev` in `api/` and root — see Quick start above |
| **Counsellor demo (cloud, auto-deploy)** | Public demo URL, hand off to a team | Fly.io API + Cloudflare Pages with GitHub Actions CI/CD — see [`docs/DEPLOY-HANDOFF.md`](docs/DEPLOY-HANDOFF.md) |
| **Counsellor demo (local Docker)** | Screensharing from your laptop | `./deploy/demo/setup-demo.sh` ([details](deploy/demo/README.md)) |
| **Cloudflare production (long-term)** | Public launch, full Workers + D1 stack | Phased migration plan in [`docs/CLOUDFLARE-MIGRATION-START-HERE.md`](docs/CLOUDFLARE-MIGRATION-START-HERE.md) |

For accounts and secrets needed across all three: [`docs/ACCOUNTS.md`](docs/ACCOUNTS.md).

## Environment variables

Minimal set needed to run locally:

| Variable | Where | Notes |
|---|---|---|
| `DATABASE_URL` | `api/.env` | `postgresql://user:pass@host:5432/dbname` |
| `JWT_SECRET` | `api/.env` | Required, ≥32 chars — startup refuses to boot below that |
| `GEMINI_API_KEY` | `api/.env` | Required for AI features; placeholder OK for counsellor parent-brief (deterministic fallback) |
| `VITE_API_URL` | `.env.local` | `http://localhost:3001/api` for local dev |

Full list with optional providers (OpenAI, Claude, Stripe, PayPal, Resend, OAuth): `api/.env.example` and `.env.example`.

## Key commands

```bash
# Frontend
npm run dev                      # Vite dev server with HMR (:3000)
npm run build                    # Production build → dist/
npm run preview                  # Serve the production build locally

# Backend (cd api/)
npm run dev                      # tsx watch (:3001)
npm run build                    # TypeScript → dist/
npm run start                    # Run compiled output (production)
npm run db:migrate               # Base schema
npm run db:migrate:ai            # AI config tables
npm run db:migrate:doors         # Door definitions schema
npm run db:migrate:counsellor    # Counsellor MVP schema (schools, sessions)
npm run db:seed                  # Seed admin user + base data
npm run db:seed:doors            # Seed 12 door definitions + ATAR bands
npm run db:seed:demo             # Seed 187-student counsellor demo cohort
npm run demo:reset               # Run all migrations + seeds end-to-end
```

## Documentation

- [`CHANGELOG.md`](CHANGELOG.md) — authoritative change history (latest: 0.8.x)
- [`INFRASTRUCTURE.md`](INFRASTRUCTURE.md) — current and target deployment topology
- [`architecture.md`](architecture.md) — system architecture (component tree, data flow, AI integration)
- [`deploy/demo/README.md`](deploy/demo/README.md) — counsellor demo runbook
- [`docs/CLOUDFLARE-MIGRATION-START-HERE.md`](docs/CLOUDFLARE-MIGRATION-START-HERE.md) — production deployment plan (P0 → P6)
- [`docs/ACCOUNTS.md`](docs/ACCOUNTS.md) — accounts and secrets checklist
- [`docs/doors-implementation.md`](docs/doors-implementation.md) — doors engine design notes

## License

Proprietary — all rights reserved.

## Support

GitHub Issues.
