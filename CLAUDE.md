# Nexpert — AI Education Planning SaaS

AI-powered education planning for NZ/AU students and parents. Helps choose learning paths (university, apprenticeship, hybrid), calibrate NCEA/IB/Cambridge scores, and generate AI-driven 2-year academic roadmaps.

## Quick Start

```bash
# Frontend (React + Vite, runs on :3000)
npm install && npm run dev

# Backend API (Express + TypeScript, runs on :3001)
cd api && npm install && npm run dev
```

Copy env files before running:
- Frontend: copy `.env.example` to `.env.local`, fill in values
- Backend: copy `api/.env.example` to `api/.env`, fill in values
- Minimum required: `DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`

## Project Structure

```
/                    React 19 + Vite + TypeScript + Tailwind frontend
/api                 Express + TypeScript backend API
/api/src/routes      API route handlers (auth, ai, subscriptions, profiles, etc.)
/api/src/services    Backend services (AI orchestrator, email, GDPR, etc.)
/api/src/db          Database schema, migrations, seed data
/api/src/middleware   Auth (JWT), rate limiting, CORS
/api/src/config      Database, Stripe, PayPal, Redis config
/components          React components (auth/, billing/, admin/, landing/, legal/)
/services            Frontend service layer (apiClient, geminiService, schoolData)
/context             React context providers (AuthContext)
/data                Static data (universities, schools)
/docs                Architecture and deployment guides
```

## Key Commands

```bash
npm run build              # Build frontend (output: dist/)
npm run dev                # Dev server with HMR (:3000)

cd api
npm run build              # Compile TypeScript (output: api/dist/)
npm run dev                # Dev server with watch (:3001)
npm run db:migrate         # Run database migrations
npm run db:migrate:ai      # Run AI config migrations
npm run db:seed            # Seed initial data
```

## Architecture

- Frontend calls backend API at `VITE_API_URL` — no direct AI API calls from client
- AI providers: Gemini Flash (primary, cheapest) -> OpenAI -> Claude (fallback chain with circuit breaker)
- Auth: JWT with bcrypt passwords, Google/Apple OAuth
- Payments: Stripe (primary) + PayPal
- All API keys are server-side only — frontend proxies through `/api/ai/*`
- Rate limiting: Free 5 AI req/day, Premium/Family 100/day

## Cloud Deployment (target: Cloudflare-first)

| Service | Provider | Config File |
|---------|----------|-------------|
| Frontend | Cloudflare Pages | (Pages dashboard; no repo file yet) |
| Backend API | Cloudflare Workers | `workers/wrangler.toml` |
| Database | Cloudflare D1 (interim: Supabase Postgres at P3) | `workers/migrations/0000_initial.sql` |
| Cache / KV | Cloudflare KV | `workers/wrangler.toml` binding |
| DNS/CDN | Cloudflare | — |

See `docs/CLOUDFLARE-MIGRATION-START-HERE.md` for the active Cloudflare-first migration plan, and `docs/ACCOUNTS.md` for the accounts/env checklist. The legacy Vercel+Render+Supabase guide is archived at `docs/archive/CLOUD-DEPLOYMENT-GUIDE.md`.

## Tech Stack

- Frontend: React 19, TypeScript, Vite 6, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: PostgreSQL (Supabase), Redis (Upstash)
- AI: Google Gemini, OpenAI, Anthropic Claude (multi-provider with fallback)
- Payments: Stripe, PayPal
- Email: Resend (transactional), Loops.so (marketing)
- i18n: English + Te Reo Maori
