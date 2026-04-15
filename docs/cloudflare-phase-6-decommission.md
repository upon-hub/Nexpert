# Phase 6 – Decommission Legacy Stack

**Goal**: After a stable period on Cloudflare (e.g. 1–3 months), retire Render (API), Supabase (DB), and Upstash (Redis); update docs to reflect the Cloudflare stack.

---

## Prerequisites

- [ ] Phase 4 complete: core API running on Workers with D1 (or hybrid with Supabase if you kept it).
- [ ] Phase 5 complete: monitoring and email in place.
- [ ] No critical traffic or features still depending on Render/Supabase/Upstash.
- [ ] Backups of production data (Supabase export, Render logs if needed) stored securely.

---

## Steps

### 1. Confirm traffic and feature parity

- [ ] All key flows (auth, profiles, subscriptions, AI, payments) working via the Worker (or hybrid).
- [ ] Frontend points only to the Worker API URL (e.g. `api.nexpert.co.nz`); no direct calls to Render.
- [ ] Run a final comparison: smoke tests, payment test mode, AI usage.

### 2. Decommission Render

- [ ] In Render dashboard: stop or delete the `nexpert-api` (or equivalent) service.
- [ ] Remove or archive any Render-specific config (e.g. in CI or env docs).

### 3. Decommission Supabase (if fully on D1)

- [ ] Export final DB dump from Supabase (backup).
- [ ] Remove Supabase project or leave it read-only for a short period.
- [ ] Remove `DATABASE_URL` and any Supabase keys from docs and secrets.

### 4. Decommission Upstash (if using KV only)

- [ ] Confirm rate limiting and cache use KV (or D1) in the Worker.
- [ ] Remove Upstash Redis usage; delete or archive the Upstash database.
- [ ] Remove `REDIS_URL` from docs and any env examples.

### 5. Update documentation

- [ ] **CLOUD-DEPLOYMENT-GUIDE.md**: Replace Vercel + Render + Supabase + Upstash with Cloudflare (Pages + Workers + D1 + KV + R2). Keep a short “Legacy” section if useful for reference.
- [ ] **INFRASTRUCTURE.md**: Update architecture diagrams and “Target Production Architecture” to Cloudflare; remove or mark Render/Supabase/Upstash as deprecated.
- [ ] **README.md**: Update “Tech Stack” and “Quick Start” to point to Cloudflare deployment and `workers/` for API.
- [ ] **docs/cloudflare-architecture-comparison.md**: No change needed; it already describes Current vs Full Cloudflare vs Hybrid.
- [ ] Remove or update any `.env.example` / deployment scripts that reference Render, Supabase, or Upstash.

### 6. Cleanup

- [ ] Delete or archive repo secrets and CI variables for Render, Supabase, Upstash.
- [ ] Update `tasks/todo.md` or project status to “Cloudflare migration complete.”

---

## Rollback (if needed)

- Keep Supabase and Render decommission dates and backup locations documented.
- If you must roll back: restore Supabase from backup, redeploy API to Render from git, point frontend back to Render API URL until issues are resolved.

---

## Outcome

- Single production stack on Cloudflare (Pages + Workers + D1 + KV + R2; email via Resend).
- Documentation and runbooks reflect the new architecture.

---

*Previous: [Phase 5 – Monitoring and email](./cloudflare-phase-5-monitoring-email.md)*  
*Migration complete.*
