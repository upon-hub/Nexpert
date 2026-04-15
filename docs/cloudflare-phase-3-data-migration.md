# Phase 3 – Data Migration Design (Postgres → D1/KV/R2)

**Goal**: Map the current PostgreSQL schema and data flows to D1 (SQLite), KV, and R2 so that a full migration or hybrid approach can be executed in Phase 4.

---

## 1. Schema mapping (Postgres → D1)

D1 is SQLite-based. Differences to handle:

| Postgres | D1 / SQLite | Notes |
|----------|-------------|--------|
| `UUID` / `gen_random_uuid()` | `TEXT`; IDs from app (`crypto.randomUUID()`) or `hex(randomblob(16))` | No native UUID type; store as text. |
| `ENUM` types | `TEXT` + `CHECK (col IN ('a','b'))` | Validate in app too. |
| `TIMESTAMPTZ` | `TEXT` (ISO8601) or `INTEGER` (unix ms) | Use `datetime('now')` for defaults. |
| `JSONB` | `TEXT` (JSON string) | Same queries via `json_extract()` etc. |
| `TEXT[]` | `TEXT` (JSON array string) or separate table | Store `'["a","b"]'` and parse in app. |
| `DECIMAL` | `REAL` or `TEXT` | Use REAL for numeric; TEXT if exact decimals matter. |
| Partial unique index | `CREATE UNIQUE INDEX ... WHERE status = 'active'` | SQLite 3.8+ supports partial indexes. |
| Triggers (`update_updated_at`) | SQLite trigger with `datetime('now')` | Supported. |
| Stored functions (`calculate_referral_tier`) | Application logic in Worker | D1 has no stored procedures. |

---

## 2. Table-by-table mapping

### Core identity and billing

- **users** → D1. Enums → TEXT + CHECK. `password_reset_expires` etc. as TEXT (ISO8601).
- **subscriptions** → D1. Partial unique: `CREATE UNIQUE INDEX idx_one_active_sub ON subscriptions(user_id) WHERE status = 'active';`
- **user_referrals** → D1. `referral_tier` as TEXT + CHECK.
- **referrals** → D1. Same enum/date handling.
- **coupons** → D1. `valid_for_products` Postgres TEXT[] → TEXT (JSON array).
- **coupon_redemptions** → D1.

### Profiles and history

- **student_profiles** → D1. `sports`, `interests`, `accelerated_subjects`, `target_universities` (TEXT[]) → TEXT storing JSON arrays. `school_report`, `performance_metrics`, `assessment_profile` (JSONB) → TEXT.
- **profile_revisions** → D1. `changes`, `snapshot` (JSONB) → TEXT.
- **user_settings** → D1.

### Chat and AI

- **chat_sessions** → D1.
- **chat_messages** → D1.
- **ai_usage** → D1. `cost_estimate` DECIMAL → REAL.

### Operational

- **webhook_events** → D1. `payload` (JSONB) → TEXT.
- **email_queue** → D1. `template_data` (JSONB) → TEXT.

---

## 3. What to put in KV vs D1

| Data | Store | Reason |
|------|--------|--------|
| User, subscriptions, profiles, referrals, coupons, chat, webhooks, email queue | **D1** | Transactional, relational, need queries and consistency. |
| Rate-limit counters, password-reset tokens (short-lived) | **KV** | High read/write, eventual consistency OK. |
| Cached university list, feature flags, config | **KV** | Read-heavy, cache invalidation by key. |
| Large exports, backups, uploaded files | **R2** | Blob storage; no egress fee to internet. |

---

## 4. Migration strategy

### Option A: One-time cutover (full D1)

1. **Create D1 database**: `wrangler d1 create nexpert-db`.
2. **Apply D1 schema**: Run the D1-compatible SQL (see `workers/migrations/0000_initial.sql` or equivalent).
3. **Export from Postgres**: Per table, `COPY` or pg_dump to JSON/CSV.
4. **Transform**: Script to convert UUIDs, dates, JSONB, arrays to D1 format.
5. **Import into D1**: Use D1 batch API or `wrangler d1 execute` with INSERTs.
6. **Validate**: Row counts, spot-check critical fields, run smoke tests against Worker + D1.
7. **Switch**: Point Worker to D1; retire Postgres after a short parallel run.

### Option B: Hybrid (keep Postgres, add KV/R2)

1. Keep Supabase (Postgres) as source of truth for users, subscriptions, profiles, etc.
2. Worker talks to Supabase via HTTP (Supabase REST/PostgREST) or Hyperdrive (direct Postgres connection).
3. Use **KV** for rate limiting, cache (e.g. university list), feature flags.
4. Use **R2** for exports and file uploads.
5. No D1 migration; Phase 4 only rewrites API in Workers and keeps existing DB.

### Recommendation for Nexpert

- **Short term**: Option B (hybrid) to reduce risk and avoid rewriting all queries for D1.
- **Later**: If you need single-vendor and lower cost, do Option A with the D1 schema and migration scripts from this phase.

---

## 5. D1 schema and migration scripts

- **Schema**: A D1-compatible SQL file is provided in `workers/migrations/0000_initial.sql` (see below). It mirrors the Postgres tables with the mappings above.
- **Migrations**: Use `wrangler d1 execute nexpert-db --file=./migrations/0000_initial.sql` for initial setup. For incremental changes, add `0001_*.sql`, etc., and run in order.
- **Seeding**: Reuse or adapt `api/src/db/seed.ts` logic to run against D1 (via Worker script or `wrangler d1 execute` with INSERTs from a seed file).

---

## 6. Referral and business logic (no stored functions in D1)

- **calculate_referral_tier(conversions)** → Implement in Worker (e.g. `referralService.ts`) and call from API routes.
- **get_referral_reward(tier)** → Same; return discount_percentage, reward_months, reward_type from a small lookup table or switch in code.
- **updated_at**: Use a D1 trigger (see migration SQL) or set `updated_at = datetime('now')` in every UPDATE in the Worker.

---

## 7. Outcome

- Clear mapping: Postgres → D1/KV/R2.
- D1 schema and migration approach defined; optional initial migration file in repo.
- Decision recorded: hybrid (Supabase + KV/R2) vs full D1 cutover for Phase 4.

---

*Previous: [Phase 2 – PoC Worker](./cloudflare-phase-2-poc-worker.md)*  
*Next: [Phase 4 – Rewrite core API in Workers](./cloudflare-phase-4-api-rewrite.md)*
