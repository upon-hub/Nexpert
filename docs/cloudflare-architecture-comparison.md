# Nexpert: Architecture Comparison

**Current vs Full Cloudflare vs Hybrid (Cloudflare + Supabase)**

This document compares three deployment options for Nexpert to support the decision on whether (and how) to move to Cloudflare.

---

## 1. At a glance

| Dimension | Current (Vercel + Render + Supabase) | Full Cloudflare | Hybrid (Cloudflare + Supabase) |
|-----------|--------------------------------------|-----------------|--------------------------------|
| **Frontend** | Vercel (SPA) | Cloudflare Pages | Cloudflare Pages |
| **API** | Render (Node/Express) | Cloudflare Workers | Cloudflare Workers |
| **Database** | Supabase (PostgreSQL) | D1 (SQLite) | Supabase (PostgreSQL) |
| **Cache / rate limit** | Upstash Redis | KV (or Durable Objects) | KV or Upstash |
| **Files / exports** | (future: S3 or similar) | R2 | R2 or Supabase Storage |
| **Email** | Resend | Resend (or Mailchannels) | Resend |
| **Payments** | Stripe + PayPal | Stripe + PayPal | Stripe + PayPal |
| **AI** | Gemini (external API) | Gemini (external API) | Gemini (external API) |

---

## 2. Legacy architecture — NOT DEPLOYED (Vercel + Render + Supabase + Upstash)

**Historical context only.** Nexpert evaluated this stack in early-stage planning but never deployed to it; the current decision (2026-04-20) is to go direct to Cloudflare-first. Kept here so the comparison table below is readable. See [archive/CLOUD-DEPLOYMENT-GUIDE.md](./archive/CLOUD-DEPLOYMENT-GUIDE.md) for the legacy setup guide.

- **Frontend**: Vite/React on Vercel, `dist/` deploy, env: `VITE_API_URL`, etc.
- **Backend**: Node.js + Express in `api/`, deployed on Render (root: `api/`).
- **Database**: Supabase PostgreSQL; schema in `api/src/db/schema.sql`; migrations and seed.
- **Cache**: Upstash Redis (rate limiting, optional session/cache).
- **Email**: Resend from the API.
- **Payments**: Stripe + PayPal; webhooks hit Render API.

### Advantages

- Matches existing code: Express, `pg`, `redis`, no refactor.
- Mature Postgres: full SQL, JSONB, extensions, tooling, backups.
- Familiar ops: standard Node server, logs, env vars.
- Free tiers: Vercel, Render (750 hrs), Supabase, Upstash → $0 MVP possible.

### Disadvantages

- Multiple vendors: DNS, frontend, API, DB, cache, email all separate.
- Render free tier: service sleeps after ~15 min; first request can be slow.
- Scaling: need to think about Render scaling, DB connection pooling, Redis limits.
- Cost at scale: Render paid, Supabase/Upstash tiers; egress can add up.

### Best for

- MVP and early stage when you want minimal change and proven stacks.
- Teams that prefer traditional Node + Postgres and existing tooling.

---

## 3. Full Cloudflare architecture (Pages + Workers + D1 + R2 + KV)

**All on Cloudflare** (see [Cloudflare migration plan](../.cursor/plans/cloudflare-migration-nexpert_1bf5239c.plan.md))

- **Frontend**: Cloudflare Pages, same Vite build, env via Pages.
- **API**: One or more Workers (e.g. Hono/itty-router), Fetch handlers instead of Express.
- **Database**: D1 (SQLite-compatible); schema ported from Postgres.
- **Cache / state**: KV for config, rate limits, cache; Durable Objects if you need strong consistency or per-user state (e.g. chat).
- **Files**: R2 for exports, uploads, assets; no egress fees to internet.
- **Email**: Resend (or similar) called from Workers; inbound via Cloudflare Email Routing.
- **Domain / DNS / WAF**: Cloudflare (optional: buy domain there).

### Advantages

- Single control plane: DNS, WAF, frontend, API, DB, storage, analytics in one place.
- No egress fees from R2; Workers/KV/D1 pricing is predictable and often cheap at low/medium scale.
- Global edge: Pages + Workers at the edge, good latency for NZ/AU/US/UK.
- No cold sleep: Workers scale to zero but don’t “sleep” like Render free tier.
- Free tiers: Pages, Workers, D1, KV, R2 generous for getting started.

### Disadvantages

- **Backend refactor**: Express → Workers (Fetch API, no Node-only APIs); new router and env/bindings.
- **D1 vs Postgres**: Different SQL dialect and features; no JSONB/advanced Postgres; migrations and tooling less mature.
- **Vendor lock-in**: Deep use of D1, KV, Durable Objects ties you to Cloudflare.
- **Runtime limits**: CPU time, memory, no long-lived connections; long AI flows may need queues or DOs.
- **Ops model**: Debugging and observability differ from a single Node process.

### Best for

- Willing to invest in a Workers + D1 refactor.
- Want one platform, low ops, and predictable cost; acceptable to adapt data model and API style to D1/Workers.

---

## 4. Hybrid architecture (Cloudflare + Supabase)

**Edge and API on Cloudflare; Postgres stays on Supabase**

- **Frontend**: Cloudflare Pages (same as Full Cloudflare).
- **API**: Cloudflare Workers; same refactor as Full Cloudflare (Express → Workers).
- **Database**: **Supabase (PostgreSQL)** — no D1; Workers call Supabase via:
  - Supabase REST/PostgREST, or
  - Direct Postgres connection (e.g. Hyperdrive or connection pooler URL).
- **Cache**: KV for edge cache and rate limiting; optional Upstash if you want Redis semantics.
- **Files**: R2 or Supabase Storage.
- **Email / payments / AI**: Unchanged (Resend, Stripe, PayPal, Gemini from Workers).

### Advantages

- **No DB migration**: Keep existing schema, migrations, backups, and Postgres features (JSONB, extensions, etc.).
- **Lower refactor risk**: Only API layer moves to Workers; data layer stays familiar.
- **Easier rollback**: Swap Workers back to Render (or another Node host) without touching DB.
- **Best of both**: Edge + global CDN + no cold sleep (Cloudflare) + mature Postgres (Supabase).
- **Scaling**: Supabase scales independently; Workers scale at the edge; you can add read replicas or upgrade Supabase when needed.

### Disadvantages

- Two vendors again: Cloudflare + Supabase (and Resend, Stripe, etc.).
- Workers must talk to Supabase over the network (latency from edge to Supabase region; use same region where possible).
- Slightly more to configure: Supabase URL/keys, connection pooling or Hyperdrive if you use direct Postgres.

### Best for

- **Recommended for Nexpert** if you want Cloudflare benefits (cost, edge, no sleep) but are not ready to bet on D1 or do a full data migration.
- Teams that want to move in steps: first frontend + API to Cloudflare, then later consider D1 if it fits.

---

## 5. Side-by-side comparison

### Cost (rough, MVP / early stage)

| Item | Current | Full Cloudflare | Hybrid |
|------|---------|-----------------|--------|
| Frontend | Vercel free | Pages free | Pages free |
| API | Render free (sleep) or paid | Workers free tier then usage | Workers free tier then usage |
| Database | Supabase free | D1 free tier | Supabase free |
| Cache | Upstash free | KV free tier | KV or Upstash free |
| Files | — | R2 free tier | R2 or Supabase |
| **Total** | **$0** (with sleep) or **~$7+** (always-on) | **$0** to low | **$0** to low |

At higher scale (e.g. 10K–100K users), Full Cloudflare and Hybrid both avoid Render and can keep API cost moderate; DB cost is Supabase vs D1 (D1 can be cheaper but less flexible).

### Reliability and scaling

| Aspect | Current | Full Cloudflare | Hybrid |
|--------|---------|-----------------|--------|
| API availability | Render sleep on free; paid more stable | Workers always-on, auto-scale | Same as Full Cloudflare |
| Global latency | Depends on Render/Supabase region | Edge-first, good globally | Edge API + single DB region (tune Supabase region) |
| DB scaling | Supabase scale / read replicas | D1 limits and design matter | Supabase scale / read replicas |
| Premium / AI chat | Same (external Gemini); rate limit via Redis or KV | Same; rate limit via KV or DO | Same; rate limit via KV |

### Migration effort (from current)

| Step | Current → Full Cloudflare | Current → Hybrid |
|------|---------------------------|------------------|
| Frontend | Recreate project on Pages, same build | Same |
| API | Full rewrite to Workers + D1 + KV | Rewrite to Workers; keep Supabase client/URL |
| Database | Port schema to D1, migrate data, change all queries | None (keep Supabase) |
| Cache | Replace Redis with KV (and maybe DO) | Replace or keep Upstash; add KV if desired |
| Email / payments | Same providers from Workers | Same |

Hybrid reduces risk and effort by keeping Postgres and only moving frontend + API to Cloudflare.

---

## 6. Recommendation summary

- **Stay on Current** if you want zero migration and can accept Render free-tier sleep and multi-vendor setup.
- **Move to Full Cloudflare** if you want a single platform and are ready to refactor API and migrate from Postgres to D1.
- **Move to Hybrid (Cloudflare + Supabase)** if you want Cloudflare’s edge and cost benefits, minimal downtime, and no database migration — **this is the most balanced option for Nexpert** and aligns with the phased plan (frontend → Workers → optional D1 later).

For premium chat and scaling from 1 → 100 → 1K → 100K users: both Full Cloudflare and Hybrid can be reliable and scalable; the main differentiator is whether you keep Postgres (Hybrid) or move to D1 (Full). Use KV (or Durable Objects) for rate limiting and session/cache in either case, and design AI chat with quotas and queues so Workers stay within CPU/time limits.

---

*See also: [archive/CLOUD-DEPLOYMENT-GUIDE.md](./archive/CLOUD-DEPLOYMENT-GUIDE.md) (legacy stack), [CLOUDFLARE-MIGRATION-START-HERE.md](./CLOUDFLARE-MIGRATION-START-HERE.md) (active migration phases).*
