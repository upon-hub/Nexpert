# Infrastructure

Three deployment paths exist depending on what you're shipping. Pick one — none replaces the others.

| Path | Purpose | Status | How to run |
|---|---|---|---|
| **Local dev** | Development | Current | `npm run dev` in `api/` and project root (see [README](README.md#quick-start-local-development)) |
| **Counsellor demo — cloud (Fly + Pages, auto-deploy)** | Public demo URL, handoff to a team, CI/CD | Current | Full handoff guide: [`docs/DEPLOY-HANDOFF.md`](docs/DEPLOY-HANDOFF.md) |
| **Counsellor demo — local Docker** | Screensharing from a laptop, pilot URLs on your own VPS | Current | `./deploy/demo/setup-demo.sh` (Docker compose: Postgres + API + nginx) |
| **Cloudflare production** | Public launch | In migration (P0 → P6) | See [`docs/CLOUDFLARE-MIGRATION-START-HERE.md`](docs/CLOUDFLARE-MIGRATION-START-HERE.md) |

The legacy single-VPS architecture (Hetzner / DigitalOcean Ubuntu + nginx + PM2 + on-host Postgres + Cloudflare Tunnel) is retired. Its scripts are archived at [`deploy/archive/`](deploy/archive/) and its notes at [`docs/archive/INFRASTRUCTURE-legacy.md`](docs/archive/INFRASTRUCTURE-legacy.md).

---

## Path 1 — Local development

Postgres + Node API + Vite frontend, all on your machine.

```bash
# Install Postgres 16, create db + user
sudo -u postgres psql -c "CREATE USER nexpert WITH PASSWORD 'nexpert_password';"
sudo -u postgres psql -c "CREATE DATABASE nexpert_db OWNER nexpert;"

# Backend
cd api && cp .env.example .env  # set DATABASE_URL + JWT_SECRET (≥32 chars)
npm install
npm run demo:reset              # migrations + seeds (admin + doors + demo cohort)
npm run dev                     # :3001

# Frontend (separate terminal)
cp .env.example .env.local      # set VITE_API_URL=http://localhost:3001/api
npm install && npm run dev      # :3000
```

Test accounts after `db:seed` + `db:seed:demo`:
- Family product: `admin@nexpert.co.nz / TestPassword123`
- Counsellor product: `demo@nexpert.nz / demo`

---

## Path 2 — Counsellor demo stack

A self-contained Docker Compose deployment for the counsellor MVP. Designed for: local laptop, single Ubuntu VPS, Azure VM, Oracle Cloud Always Free, Hetzner, DigitalOcean, anywhere Docker runs.

```bash
./deploy/demo/setup-demo.sh
# → http://localhost:8080/counsellor
# → login: demo@nexpert.nz / demo
```

What it spins up:
- Postgres 16 (containerized, demo-only data)
- Express API container (built from `api/`)
- nginx serving the Vite build with `/api/*` proxied to the API container
- Hardcoded demo counsellor and 187-student cohort seeded automatically

Full runbook including provider-specific instructions (Cloudflare Pages + remote API, Azure VM + Caddy TLS, etc.) and the 12-minute counsellor pitch script: [`deploy/demo/README.md`](deploy/demo/README.md).

Resource needs: ~600 MB RAM, ~1.5 GB disk, ~$0–$25 NZD/month depending on host.

---

## Path 3 — Cloudflare production (target)

The plan and code for the production deployment are in flight. Phases run sequentially:

| Phase | Outcome | Doc |
|---|---|---|
| **P0** | DNS + WAF on Cloudflare | [`docs/cloudflare-phase-0-dns-edge.md`](docs/cloudflare-phase-0-dns-edge.md) |
| **P1** | Frontend on Cloudflare Pages | [`docs/cloudflare-pages-setup.md`](docs/cloudflare-pages-setup.md) |
| **P2** | PoC Worker (health + universities) | [`docs/cloudflare-phase-2-poc-worker.md`](docs/cloudflare-phase-2-poc-worker.md) |
| **P3** | D1 schema + data migration design | [`docs/cloudflare-phase-3-data-migration.md`](docs/cloudflare-phase-3-data-migration.md) |
| **P4** | Auth + core routes on Workers | [`docs/cloudflare-phase-4-api-rewrite.md`](docs/cloudflare-phase-4-api-rewrite.md) |
| **P5** | Monitoring + email routing | [`docs/cloudflare-phase-5-monitoring-email.md`](docs/cloudflare-phase-5-monitoring-email.md) |
| **P6** | Decommission interim services | [`docs/cloudflare-phase-6-decommission.md`](docs/cloudflare-phase-6-decommission.md) |

Start here: [`docs/CLOUDFLARE-MIGRATION-START-HERE.md`](docs/CLOUDFLARE-MIGRATION-START-HERE.md). The Worker app (`workers/src/`) and D1 migrations (`workers/migrations/`) already exist — only configuration and secrets remain.

### Target stack at the end of P6

| Service | Provider | Config |
|---|---|---|
| DNS / CDN / WAF | Cloudflare | Dashboard |
| Frontend | Cloudflare Pages | Pages dashboard, build = `npm run build`, output = `dist` |
| Backend API | Cloudflare Workers (Hono) | `workers/wrangler.toml`, `workers/src/` |
| Database | Cloudflare D1 | `workers/migrations/` |
| Cache / sessions | Cloudflare KV | Binding in `wrangler.toml` |
| Object storage | Cloudflare R2 | (when needed for uploads) |
| Email (transactional) | Resend | API key as Worker secret |
| Email (inbound) | Cloudflare Email Routing | Dashboard |
| Monitoring | Cloudflare Analytics + Sentry (optional) | Dashboard + `SENTRY_DSN` |
| Payments | Stripe + PayPal | Webhooks routed to Worker |

Estimated cost at 1k paying users: ~NZ$15–30/mo. Most components fit within Cloudflare free tier limits at that scale.

### Interim state (where things live today, before P3 finishes)

| Service | Where | Note |
|---|---|---|
| Database | Supabase Postgres | Migrates to D1 at P3 |
| Cache | Upstash Redis | Replaced by KV at P5 |
| Frontend | Cloudflare Pages (when P1 ships) | — |
| Backend API | Render / Express container (until Worker rewrite at P4) | — |

---

## Account checklist

Every external account and credential needed across the three paths: [`docs/ACCOUNTS.md`](docs/ACCOUNTS.md).

## Where it was

The pre-migration single-VPS architecture is archived. Do not run it.
- Scripts: [`deploy/archive/setup-vps.sh`](deploy/archive/setup-vps.sh), [`deploy/archive/ecosystem.config.js`](deploy/archive/ecosystem.config.js), [`deploy/archive/backup.sh`](deploy/archive/backup.sh)
- Notes: [`docs/archive/INFRASTRUCTURE-legacy.md`](docs/archive/INFRASTRUCTURE-legacy.md), [`docs/archive/DEPLOYMENT-legacy.md`](docs/archive/DEPLOYMENT-legacy.md), [`docs/archive/CLOUD-DEPLOYMENT-GUIDE.md`](docs/archive/CLOUD-DEPLOYMENT-GUIDE.md)
