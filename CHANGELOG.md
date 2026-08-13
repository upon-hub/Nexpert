# Changelog

All notable changes to the Nexpert project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---
## [Unreleased] - 2026-08-13

### Added — System administration console
- **`/admin` console** (`components/admin/`) — tabs for Overview, Users, Subscriptions, Email & SMTP, AI models, AI usage and the Audit log. Replaces the old `/admin/ai` page, which now redirects.
- **Role-based access** — new `users.role` enum (`user` → `support` → `admin` → `superadmin`), checked against the database on every `/api/admin` request. `support` is read-only; `superadmin` is required for role changes and erasure. `ADMIN_EMAILS` is now only a migration-time bootstrap, not an authorization source.
- **Multi-factor authentication** — TOTP (RFC 6238) implemented on `node:crypto` with no new dependency, single-use bcrypt-hashed backup codes, replay protection on the accepted step, and AES-256-GCM encrypted seeds. Two-step login (`POST /api/auth/login` → `POST /api/auth/login/mfa`), self-service at `/security`, and enforcement on admin sessions in production (`REQUIRE_ADMIN_MFA`).
- **User management** — search/filter accounts (student + parent), create-and-invite, edit, change email with re-verification, trigger password resets, revoke sessions, clear lockouts, reset a lost second factor, change roles, deactivate, and superadmin-only anonymisation for erasure requests.
- **Subscription overrides** — grant or change a tier locally with a mandatory reason; responses state plainly that nothing changes at Stripe/PayPal.
- **SMTP management** — CRUD for SMTP profiles with connection and send tests, plus a dependency-free SMTP client (`smtpService.ts`) supporting STARTTLS, implicit TLS and AUTH PLAIN/LOGIN. Transactional email now prefers a configured SMTP profile, falling back to Resend.
- **AI governance** — enable/disable providers, register models with pricing and context limits, per-feature routing validated against registered models, platform-wide and per-user token/cost reporting, and per-user quotas (daily requests, monthly tokens/cost, AI on-off) enforced by the rate limiter.
- **Audit trail** — `admin_audit_log` records every admin change and every deliberate unmasking of personal data, with PII-masked labels and secrets redacted from metadata.
- **`npm run verify:admin`** — 40 end-to-end assertions (MFA enforcement, role checks, masking, session revocation, secret storage, routing validation) against a throwaway embedded Postgres.

### Security
- **Coupon administration was open to any Family subscriber** — `GET/POST/PATCH/DELETE /api/coupons` were gated on `requireTier('family')`, letting any paying customer mint 100%-off codes. They now require the `admin` role.
- **SMTP passwords were stored verbatim** — the old endpoint accepted a client-supplied `encryptedPassword` and wrote it to the database unchanged. Passwords are now AES-256-GCM encrypted server-side and are never returned by the API; the legacy column is deprecated and no longer written.
- **Password-reset, email-verification and counsellor session tokens are now stored as SHA-256 hashes**, so a database read can no longer be replayed into an account takeover. Tokens issued before the migration are invalidated.
- **Sessions can now be revoked** — JWTs carry a `tokenVersion` claim checked against the database; password resets, password changes, email changes, deactivation, role changes and admin-forced logout all invalidate outstanding tokens.
- **JWT verification pins HS256**, closing off algorithm-confusion and `alg: none` attempts.
- **Per-account login lockout** — 8 failed attempts trigger a 15-minute cool-off, complementing the existing per-IP limiter.
- **Transactional emails escape interpolated user data** — a display name was previously injected into email HTML unescaped.
- **Counsellor endpoints no longer return internal error messages** to the client.
- **PII posture** — admin list and detail views are masked by default; revealing is audited. Email addresses are masked in server logs and audit metadata, and secrets are redacted from anything written to the audit log.

### Security — follow-up pass
- **Sessions no longer live in `localStorage`** — both the consumer JWT and the counsellor opaque token were duplicated into `localStorage` alongside the httpOnly cookie the server already sets; an XSS bug anywhere in either app would have been a full session steal. Both `apiClient.ts` and `counsellorApi.ts` now rely solely on the httpOnly cookie (`credentials: 'include'`); the counsellor login route gained the matching `res.cookie(...)`/`res.clearCookie(...)` pair. Removed the dead `services/authService.ts` shim, which decoded JWTs client-side and had no remaining callers.
- **Account deletion had two implementations at different levels of rigor** — `DELETE /api/users/account` was a same-request soft-delete with a single password check and no session invalidation, sitting alongside the proper two-step, email-confirmed erasure pipeline at `POST /api/gdpr/delete` (`gdprService.deleteUserData`). The weaker path is removed; `usersApi.deleteAccount` is replaced by `gdprApi.requestDeletion`/`confirmDeletion`.
- **`db:seed:demo` refuses to run in production** unless `ALLOW_DEMO_SEED=true` is set explicitly — it creates a counsellor account (`demo@nexpert.nz`) with a guessable, publicly documented password, which must never land in a customer-facing database. The demo Docker stack opts in itself; `deploy/live` does not set the flag. The password itself is now overridable via `DEMO_COUNSELLOR_PASSWORD` for any deployment reachable from the internet (e.g. a pilot URL).
- **`createRateLimiter`'s Redis-outage behavior now matches `aiRateLimit`'s** — fails open only outside production, fails closed (503) in production, instead of always failing open regardless of environment. (Not currently wired to any route, but the default was a footgun waiting for its first caller.)
- Added `@types/react`/`@types/react-dom` — the frontend had no React type definitions at all, so `tsc --noEmit` was silently skipping most JSX/props type checking. This surfaced ~75 pre-existing type errors unrelated to this work (assessment engines, recommendation services, school/university data) that predate this session; they don't block `vite build` (which doesn't type-check) and are left for a separate pass.
- Assessed registration's "email already registered" response as an accepted, industry-standard UX pattern (GitHub, Stripe, Auth0 all reveal it) rather than an enumeration bug — the real mitigation, rate limiting on `/api/auth/register`, was already in place.

### REST design cleanup (admin API)
- `PUT /admin/subscriptions/user/:userId` → `PUT /admin/subscriptions/users/:userId` (pluralized to match every other collection in the API).
- `DELETE /admin/email/smtp/:id`, `DELETE /admin/ai/models/:id`, `DELETE /admin/ai/quotas/:userId` now return `204 No Content` instead of `200 {success: true}` — there's nothing left to say once the resource is gone.
- Added `GET /admin/email/smtp/:id` (existed for PATCH/DELETE but not GET) and `Location` headers on the `201` responses for user and SMTP profile creation. (AI model creation stayed without one — models are addressed by a provider+model pair, not a single-resource URI, so a `Location` header would point at a route that doesn't exist.)

### Changed
- Root `tsconfig.json` now excludes `api/`, `workers/` and `deploy/` — those have their own configs and were being type-checked under browser settings.
- `npm run demo:reset` / `live:reset` include the new `db:migrate:admin` step.

---
## [2026-07-09]

### Added — Vision Support (Azure Foundry gpt-5-nano)
- **POST /api/vision/analyze endpoint** (commit d10f5bb) — accepts multipart/form-data image upload + optional prompt, converts to base64, sends to Azure Foundry gpt-5-nano ($0.05/1M tokens) for analysis. Returns {analysis, model}. 100x cheaper than GPT-5.5 for image tasks.
- **azureVision.ts** provider — fetch()-based Azure OpenAI call with image_url multimodal content (data:image/jpeg;base64,...). Reads AZURE_FOUNDRY_API_KEY, AZURE_FOUNDRY_BASE_URL, AZURE_FOUNDRY_VISION_MODEL from env.
- **callVision()** exported from providers/index.ts — unified vision dispatch function.
- **Route registered** in api/src/index.ts at /api/vision.
- **.env.example** — added AZURE_FOUNDRY_API_KEY, AZURE_FOUNDRY_BASE_URL, AZURE_FOUNDRY_VISION_MODEL docs.
- **TypeScript build verified** — tsc passed with exit code 0.

### Infrastructure — Model Routing
- Text/reasoning stays on gpt-5.5 ($5/1M), image evaluation uses gpt-5-nano ($0.05/1M)
- gpt-4o-mini deprecated — gpt-5-nano is the replacement for cheap vision tasks
- Raw multipart parser used (no multer dependency needed)

---

## [Unreleased]

### Deployment — 2026-07-08
- **Live at https://nexpert.co.nz** — deployed on forecast-vm (192.168.129.8) via Docker demo stack (web:8080, api:3001, db:5433, redis)
- **Cloudflare Tunnel** configured for HTTPS termination (tunnel ID: 4c99da51)
- **Caddy reverse proxy** routes by hostname (nexpert.co.nz → localhost:8080)
- **Demo data seeded** — 187 students, 60,588 door-status snapshots, 26 weeks of history. Login: `demo@nexpert.nz / demo`

### Added — 2026-06-30
- **Assessment API routes with server persistence** (commit 499a3f3) — `POST /api/profiles/:profileId/assessment` saves assessment results (validates answers against canonical questions, stores in `student_profiles.assessment_profile` JSONB), `GET /api/profiles/:profileId/assessment` retrieves latest results, `GET /api/profiles/:profileId/assessment/history` gets assessment history via profile_revisions table. All routes require `authenticateToken` middleware. AssessmentWizard wired to call new API instead of keeping results in local state only.

### Fixed — 2026-06-30
- **Auth consolidation** (commit aa58eb7) — consolidated dual auth systems to JWT-backed `authService` shim, fixed `aiConfigClient.ts` broken import (`apiClient` → `api`), removed legacy localStorage auth with base64 "hashing". 5 files updated to use `useAuth()` from AuthContext instead of legacy `authService`.


### Documentation cleanup
- **README.md rewritten** (539 → ~180 lines). Removed stale "Phase 7/8 Planned" roadmap (the CHANGELOG is now the authoritative change history). Quick Start corrected to include backend setup, not just `GEMINI_API_KEY`. Added counsellor demo section and counsellor-product context. Buried "Testing login" content promoted to the main Quick Start.
- **CLAUDE.md rewritten**. Now reflects the two-product reality (family + counsellor MVP), references the deterministic Doors engine as the moat, documents the demo deployment stack, and lists important conventions (TypeScript ESM `.js` imports, transactional migrations, no fallback JWT secret, no mock DB).
- **INFRASTRUCTURE.md rewritten** (7 lines → useful). Three deployment paths clearly laid out: local dev, counsellor demo stack, Cloudflare production target. Links to phase docs and account checklist.
- **architecture.md spot-fixed**. Replaced wrong model names (`gemini-3-pro-preview`, `gemini-3-flash-preview` — never existed) with the actual multi-provider orchestrator (Gemini 2.5 Flash → OpenAI gpt-4o-mini → Claude Haiku 4.5). Removed obsolete "mockDb / LocalStorage as primary store" claims (Postgres has been authoritative since 0.5+). Added Counsellor product subsection to the component tree.
- **`project-status.md` archived** (`docs/archive/project-status-2026-01.md`). Stale roadmap dated January 2026 / version 0.5.0 contradicting the CHANGELOG. CHANGELOG.md is the single source of truth for project state.
- **Legacy VPS deploy scripts archived** (`deploy/archive/`). `setup-vps.sh`, `ecosystem.config.js`, and `backup.sh` belonged to the retired single-VPS architecture (PM2 + on-host Postgres at `/var/www/nexpert`). Replaced by `deploy/demo/` for the demo stack and the Cloudflare migration plan for production.

### Frontend
- **`Card` UI primitive** (`components/ui/Card.tsx`). Composable `Card` + `CardHeader` + `CardBody` + `CardFooter` family with `variant` (surface/subtle/outline), `size` (sm/md/lg), `tone` (neutral/brand/success/warning/danger), opt-in `interactive` keyboard/focus behavior, and built-in `isLoading` / `isEmpty` states. Replaces drift across dashboards.
- **AIPlanner Term view layout fix** (`components/AIPlanner.tsx`). Term cards retrofitted onto the new `Card` primitive: padding `p-8` → `p-5`, radius `rounded-[2rem]` → `rounded-2xl`, removed `h-full` stretching, grid gap `gap-8` → `gap-6`, added `2xl:grid-cols-3`. Cards no longer overstretch on wide screens.
- **AIPlanner Weekly tiles** (`components/AIPlanner.tsx`). Activity tiles also moved onto `Card size="sm"`; dropped `h-full`.

### Counsellor MVP (B2B2C wedge)
- **Counsellor product surface** (`components/counsellor/`). New `/counsellor` route — login, cohort triage dashboard with status filters, student detail with 26-week door-status timeline, AI parent-meeting brief modal. Opaque-token auth, separate from consumer JWT.
- **Counsellor backend** (`api/src/routes/counsellor.ts`, `services/cohortService.ts`, `services/parentBriefService.ts`, `middleware/counsellorAuth.ts`, `db/migrations/0003_counsellor_mvp.sql`, `db/seed-demo-cohort.ts`). Cohort service runs the existing deterministic Doors engine across a whole school in <30ms for 187 students × 12 doors. Parent-brief service uses Gemini 2.5 Flash with a deterministic fallback so the demo works without an API key.
- **Demo deployment stack** (`deploy/demo/`). One-command Docker Compose stack: Postgres + Express API + nginx-served frontend. `./deploy/demo/setup-demo.sh` brings it up end-to-end with 187 seeded students and 26 weeks of door history pre-populated. Works on any Ubuntu / VPS / Azure VM / Oracle Cloud Always Free / Cloudflare Pages + remote API. Falls back gracefully to native non-Docker run for environments where Docker Hub is blocked.

---

## [0.7.0] - 2026-05-02

Senior-engineer audit + multi-phase refactor (Phases A-D). Backend `tsc` and frontend `vite build` both green. 35 files modified, 14 new files. Follow-up tasks tracked in `docs/REFACTOR-FOLLOWUPS.md`.

### Security & Correctness (Phase A — hot fixes)
- **JWT fallback secret removed** (`api/src/routes/auth.ts:85`, `:155`). New `api/src/config/secrets.ts` validates `JWT_SECRET` (min 32 chars) at startup; `middleware/auth.ts` and routes import the validated constant — no more `process.env.JWT_SECRET || 'fallback-secret'` anywhere.
- **Stripe webhook signature verification fixed** (`api/src/index.ts`). Moved `express.raw()` for `/api/webhooks/stripe` ahead of route mounting so the raw body reaches the route (previously parsed by `express.json()` first, making signature checks always fail).
- **Migrations now transactional** (`api/src/db/migrate-ai.ts`, `migrate-doors.ts`). Wrapped in `BEGIN/COMMIT/ROLLBACK` so partial failures roll back instead of leaving the DB half-migrated.
- **REDIS_URL required in production** (`api/src/config/redis.ts`). Refuses to start with `NODE_ENV=production` if `REDIS_URL` is missing — closes a silent rate-limit-disabled foot-gun.
- **D1 migration 0001 added** (`workers/migrations/0001_ai_doors.sql`). Mirrors Postgres `0001_ai_config.sql` + `0002_doors.sql`: `ai_providers`, `ai_models`, `ai_routing_policies`, `ai_usage_records`, `smtp_settings`, `door_definitions`, `atar_conversion`, `admission_tests`, `concept_coverage`, `door_status_snapshots`, plus `student_profiles.target_doors / excluded_doors` columns.

### Backend Structure (Phase B)
- **Shared DB query helpers** (`api/src/db/queries.ts`, `db/fieldMaps.ts`). `getUserWithSubscription()` replaces 3 duplicated SELECTs in middleware/auth + routes/auth. `applyDynamicUpdate()` replaces 4 hand-rolled `updates[]/values[]/paramIndex` builders in users / profiles / coupons / gdpr.
- **AI orchestrator split** (`api/src/services/ai/`). The 618-line `eduAiOrchestrator.ts` is now a thin compat shim re-exporting from:
  - `ai/orchestrator.ts` — entry + fallback loop
  - `ai/circuitBreaker.ts` — Redis-backed (in-memory fallback)
  - `ai/tokenUsage.ts` — extraction + DB log + cost estimate
  - `ai/pricing.ts` — per-provider × per-model unit prices
  - `ai/promptContext.ts` — student-context snippet builder
  - `ai/providerSelection.ts` — primary + fallback ordering
  - `ai/providers/{gemini,openai,azure,claude,index}.ts` — one file per provider, ≤ 80 lines each
- **Centralized error handling** (`api/src/lib/apiError.ts`). New `ApiError` class + named factories (`badRequest`, `unauthorized`, `forbidden`, `notFound`, `conflict`, `tooManyRequests`) + `asyncHandler()`. `errorHandler.ts` formats `ApiError` and `ZodError` uniformly. `routes/auth.ts` migrated as the exemplar — 8 handlers, all `try/catch` removed, ~100 lines saved. `AppError` kept as deprecated alias.
- **Constants module** (`api/src/config/constants.ts`). JWT expiries, cookie maxAges, circuit-breaker thresholds, AI message limits, rate-limit windows, password reset TTLs — all centralized. Magic numbers in `routes/auth.ts` already replaced; remaining inline literals queued in follow-ups.

### Frontend Structure (Phase C)
- **react-router-dom v7 replaces hand-rolled hash router** (`AppWrapper.tsx`). New `BrowserRouter` + `Routes` + `RequireAuth` outlet. All 8 route components are `React.lazy()`-wrapped — auth/billing/referral chunks now stream in on demand (each < 12 kB).
- **Shared UI primitives**:
  - `components/ui/FormField.tsx` (+ `FormTextarea`) — labelled input with hint/error, replaces ~15 hand-rolled snippets, accessibility-correct.
  - `components/ui/AsyncBoundary.tsx` — Suspense + ErrorBoundary in one wrapper.
  - `components/ui/DataTable.tsx` — paginated table for admin/log lists.
  - `components/ErrorBoundary.tsx` — crash isolation for risky subtrees.
  - `hooks/useApi.ts` — generic loading/error/abort wrapper for any backend call.
  - `hooks/useSchoolReportProcessing.ts` — exemplar split: extracts the parsing state machine out of `SchoolReportUpload.tsx` (god component decomposition pattern).
- **Bundle splitting** (`vite.config.ts`). `manualChunks` for `vendor-react`, `vendor-charts`, `vendor-icons`, `data-tahatu`, `data-schools`. Combined with route-level lazy loading: main chunk dropped from 700 kB → 606 kB; 8 lazy-loaded chunks ≤ 12 kB each.

### Reliability & Cost (Phase D)
- **Circuit breaker now Redis-backed** (`api/src/services/ai/circuitBreaker.ts`). Per-provider `ai:cb:fail:<p>` (rolling count) + `ai:cb:open:<p>` (open marker, 5-min TTL) keys; multi-instance deployments share state, restarts no longer reset the failure window. Falls back to in-memory map if Redis is unreachable so an outage doesn't take the AI path down.
- **AI cost calculation implemented** (`api/src/services/ai/pricing.ts`). Per-provider × per-model USD-per-million-token rates for Gemini, OpenAI, Azure, Anthropic. `ai_usage.cost_estimate` is now populated instead of always `null`.
- **Claude moved to official SDK with prompt caching** (`api/src/services/ai/providers/claude.ts`). Replaced raw `fetch` with `@anthropic-ai/sdk`. System prompt marked `cache_control: { type: 'ephemeral' }` — multi-turn chats within the 5-minute cache window pay ~10 % of headline input rate for the cached portion (large win on the long Nexpert system prompt).

### Changed (developer-visible)
- `types.ts` — `language: 'en' | 'mi'` retained with explanatory comment ('mi' is type-only; `locales/mi.json` still missing as of 2026-05).
- `api/src/services/schoolReportParseService.ts:104` — fixed pre-existing duplicate-identifier compile error in Gemini text-accessor cast.
- `api/src/middleware/errorHandler.ts` — `AppError` is now `export const AppError = ApiError` (alias kept for back-compat); `_next` parameter prefix marks it as deliberately unused.

### Dependencies
- Added: `@anthropic-ai/sdk` (api/), `react-router-dom` (root), `i18next`, `react-i18next`, `i18next-browser-languagedetector` (root — were previously imported but absent from `package.json`).

### Build Status
- `cd api && npm run build` — clean (zero `tsc` errors).
- `npm run build` — clean (1797 modules, 606 kB main + chunks).

---

## [0.6.0] - 2026-04-15

### Added
- **All-Cloud Deployment Setup**: Vercel (frontend) + Render (backend) + Supabase (DB) — $0/month on free tiers
- **CLAUDE.md**: Project documentation for Claude Code portability on any device
- **Frontend .env.example**: Environment variable template for frontend config
- **Multi-provider AI orchestrator**: Gemini Flash primary with OpenAI/Claude fallback chain and circuit breaker
- **AI config admin panel**: Admin routes and UI for AI provider/model management
- **School report AI parsing service**: Server-side report parsing via Gemini
- **Edu AI orchestrator**: Centralized AI routing with token tracking and cost estimation
- **Language switcher component**: i18n support with English + Te Reo Maori
- **Legal pages**: About, Contact, Terms & Conditions pages
- **Admin panel**: AI configuration and system management UI
- **Cloudflare migration docs**: 6-phase migration plan with architecture comparison (for future use)
- **OAuth setup guide**: Google + Apple sign-in configuration docs
- **Security verification docs**: Comprehensive security audit documentation
- **University dataset**: AU/NZ/US/UK universities canonical data (CSV + JSON)

### Changed
- **Landing page**: Redesigned and streamlined
- **Login form**: Enhanced with OAuth social login buttons
- **Dashboard**: Simplified layout
- **Auth context**: Improved token handling and session management
- **AI services**: All AI calls now proxy through backend only — no client-side API keys
- **Privacy policy**: Updated with comprehensive data handling details
- **Billing dashboard**: UI improvements
- **Database schema**: Added AI usage tracking, chat sessions, SMTP settings, webhook events, email queue tables
- **Rate limiting**: Tiered limits (Free: 5 AI req/day, Premium/Family: 100/day)
- **PayPal config**: Production-ready sandbox/live toggle

### Fixed
- **Security**: Removed GEMINI_API_KEY exposure from frontend Vite bundle
- **Render deployment**: Added health check path for proper service monitoring

### Infrastructure
- render.yaml: Health check, Singapore region, production env vars
- vercel.json: SPA rewrites, Vite framework config
- Supabase: Full PostgreSQL schema with migrations
- Upstash Redis: Cache and rate limiting
- Cloudflare: DNS/CDN/Email routing

---

## [Unreleased]

### Deployment — 2026-07-08
- **Live at https://nexpert.co.nz** — deployed on forecast-vm (192.168.129.8) via Docker demo stack (web:8080, api:3001, db:5433, redis)
- **Cloudflare Tunnel** configured for HTTPS termination (tunnel ID: 4c99da51)
- **Caddy reverse proxy** routes by hostname (nexpert.co.nz → localhost:8080)
- **Demo data seeded** — 187 students, 60,588 door-status snapshots, 26 weeks of history. Login: `demo@nexpert.nz / demo`

### Added — 2026-06-30
- **Assessment API routes with server persistence** (commit 499a3f3) — `POST /api/profiles/:profileId/assessment` saves assessment results (validates answers against canonical questions, stores in `student_profiles.assessment_profile` JSONB), `GET /api/profiles/:profileId/assessment` retrieves latest results, `GET /api/profiles/:profileId/assessment/history` gets assessment history via profile_revisions table. All routes require `authenticateToken` middleware. AssessmentWizard wired to call new API instead of keeping results in local state only.

### Fixed — 2026-06-30
- **Auth consolidation** (commit aa58eb7) — consolidated dual auth systems to JWT-backed `authService` shim, fixed `aiConfigClient.ts` broken import (`apiClient` → `api`), removed legacy localStorage auth with base64 "hashing". 5 files updated to use `useAuth()` from AuthContext instead of legacy `authService`.


### Phase 7: School Database UI (In Progress)
- IB Diploma Programme comprehensive guide with interactive calculators
- Cambridge A-Level and UCAS tariff guide
- Curriculum comparison tool (NCEA vs IB vs Cambridge)
- School report upload and AI parsing UI
- School autocomplete for wizard integration
- SystemGuide integration with new curriculum tabs
- NCEA 2027 changes awareness (new achievement standards)

**Backend Services (Complete):**
- schoolData.ts - 50 NZ schools database
- reportParserService.ts - AI-powered parsing
- cambridgeService.ts - UCAS calculations
- curriculumEffortService.ts - effort comparison

### Planned - Phase 8: Advanced Subject Recommendations
- Complete degree/major database for NZ Top 8 and AU Go8
- Subject-level recommendations with opportunity cost analysis
- Paper-level analysis and recommendations
- Curriculum effort comparison system
- Subject planning tools and wizards

---

## [0.5.0] - 2026-01-19

### Added
- **Tahatu NZ Vocational Framework**: Complete NZ-specific career assessment
  - 6 vocational pathways with Māori names (Hanga/Construction, Auaha/Manufacturing, Ahu Whenua/Primary, Ratonga/Services, Hapori/Social, Auahatanga/Creative)
  - 30 assessment questions across interests, skills, values, and work style
  - NZ labor market outlook data (2024-2034) with growth projections
  - NCEA subject recommendations by pathway
  - Career mapping to NZ industries

- **Animated Onboarding System**
  - 8-step animated onboarding flow with confetti completion
  - Interactive guided tour system with spotlights
  - Reusable StepWizard components with React Context
  - CSS animations library (50+ keyframes and utility classes)

- **Enhanced Landing Page**
  - RIASEC & Tahatu assessment showcase
  - Real university rankings display (QS, THE, ARWU)
  - Vocational pathways with growth projections
  - GDPR compliance trust badges
  - Updated feature grid (9 features)

### Changed
- Tahatu assessment now uses new comprehensive framework
- Landing page redesigned to showcase all new features
- Updated documentation to reflect Phase 4-6 completion

### Technical
- Added `styles/animations.css` with comprehensive animation library
- Created `components/onboarding/OnboardingFlow.tsx`
- Created `components/onboarding/GuidedTour.tsx`
- Created `components/ui/StepWizard.tsx`
- Created `data/assessments/tahatu-framework.ts`
- Updated `components/TahatuAssessment.tsx`
- Updated `components/landing/LandingPage.tsx`

---

## [0.4.0] - 2026-01-18

### Added
- **Real University Rankings**: QS 2024, THE 2024, ARWU 2023 for all 16 universities
- **Education Trends**: 10-year projections (2024-2034) for NZ/AU education market
- **Emerging Fields Data**: AI/ML, Sustainability, Digital Health, Cybersecurity, FinTech trends

### Changed
- University data now includes multiple ranking systems
- Enhanced university matching with ranking-based confidence scores

### Technical
- Updated `data/universities.ts` with comprehensive rankings
- Added education trend projections data

---

## [0.3.0] - 2026-01-17

### Added
- **GDPR Compliance (Articles 15-21)**
  - AES-256-GCM encryption for all PII
  - Right to Access, Rectification, Erasure, Portability
  - Granular consent management with version history
  - Data export (JSON) and deletion capabilities
  - Audit logging for compliance

- **PayPal Integration**
  - Alternative payment method alongside Stripe
  - Subscription management via PayPal
  - Webhook handling for payment events

- **Official RIASEC Assessment**
  - 42-question Holland Code assessment
  - 6 personality types (Realistic, Investigative, Artistic, Social, Enterprising, Conventional)
  - Validated scoring with career-degree mapping
  - Consistency and differentiation analysis

- **Privacy Policy Page**
  - Comprehensive GDPR-compliant privacy documentation
  - Cookie policy
  - Data retention information

- **Backend API Structure**
  - Express/Node.js API server
  - PostgreSQL database with Redis caching
  - JWT authentication
  - Stripe subscription management
  - Tiered referral reward system

### Changed
- Updated pricing to yearly subscriptions ($99.99 Premium, $199 Family)
- Enhanced security with AES-256-GCM encryption

### Technical
- Created `api/` directory with full backend structure
- Added GDPR database schema and services
- Created `components/legal/PrivacyPolicy.tsx`
- Updated `data/assessments/riasec-official.ts`
- Added PayPal configuration and routes

---

## [0.2.0] - 2026-01-17

### Added
- Comprehensive README.md with full project documentation
- INFRASTRUCTURE.md with deployment and backend architecture documentation
- Premium user tier structure and feature matrix
- AI chatbot configuration for premium users (Gemini + ChatGPT)
- User settings structure for backend integration
- Subscription tier definitions (Free, Premium, Enterprise)
- Quick Self Test flow for rapid assessment
- Enhanced user flow diagrams in documentation

### Changed
- Updated documentation structure for production readiness
- Reorganized project documentation files
- Enhanced user flow documentation with visual diagrams
- Improved changelog format with migration notes

### Technical
- Defined database schema for PostgreSQL migration
- Created API endpoint structure for future backend
- Documented security configuration and headers
- Added monitoring and logging recommendations
- Structured data models for assessment and university data

---

## [0.1.0] - 2025-01-XX

### Added
- User management system with authentication service
- Registration component with email/password signup
- Profile history and revision tracking system
- RIASEC career interest assessment (Holland Code)
- Tahatū career pathway assessment (NZ-specific)
- Assessment-based AI recommendations
- Profile Manager component for CRUD operations
- Profile Review component for editing profiles
- Profile History component for viewing revisions
- Assessment Wizard component with multi-step flow

### Changed
- Enhanced Smart Wizard with optional assessment step (Step 0)
- Updated App.tsx with new authentication flow
- Improved portal selection with clearer user types
- Enhanced form validation and error handling

### Technical
- Added UserAccount and UserSession types
- Added ProfileRevision type for history tracking
- Added RIASECResults and TahatuResults types
- Added AssessmentProfile type for combined assessments
- Created authService.ts for authentication logic
- Created assessmentService.ts for scoring logic
- Created profileHistoryService.ts for revision tracking
- Created recommendationService.ts for AI recommendations

---

## [0.0.1] - 2024-12-XX

### Added
- Master implementation plan consolidating Phase 2 and Phase 3 enhancements
- Detailed planning documentation in `docs/` folder:
  - `master-implementation-plan.md`: Consolidated master plan
  - `school-database-plan.md`: Phase 2 detailed plan
  - `comprehensive-university-plan.md`: Phase 3 detailed plan
- Updated architecture documentation with planned enhancements
- Updated project status with Phase 2 and Phase 3 roadmap

### Changed
- Architecture documentation now includes planned Phase 2 and Phase 3 features
- Project status documentation updated with new implementation phases

---

## [0.0.0] - 2024-12-XX

### Added
- Initial project setup with React 19, TypeScript, and Vite
- Landing page with hero section and feature grid
- Authentication flow (landing → login → portal select)
- Multi-tenant portal system supporting parent and student portals
- 4-step Smart Wizard survey for student profile creation
  - Step 1: Scholarly Identity (name, age, year level)
  - Step 2: Academic Framework (NCEA/IB/Cambridge selection)
  - Step 3: University Goals (university, degree, major selection)
  - Step 4: Interests & Routine (extracurricular activities)
- AI-powered strategic planning integration with Google Gemini API
  - `gemini-3-pro-preview` for complex strategic plan generation
  - `gemini-3-flash-preview` for real-time counseling chat
- Dashboard with multiple view modes:
  - Roadmap view: University matching and pathway analysis
  - Term view: 4-quarter performance cycles
  - Weekly view: 7-day routine synchronization
  - System view: University repository browser
- University repository with 16 top-tier universities:
  - New Zealand Top 8 universities
  - Australian Group of Eight universities
  - Degree requirements and prerequisites by curriculum
- Mock database with LocalStorage persistence
  - Parent profile management
  - Student profile CRUD operations
  - Multi-tenant data isolation
- Tailwind CSS styling system with custom typography
  - Merriweather serif font for headings
  - Inter sans-serif font for body text
  - Deep Indigo (#00204E) color scheme
  - Profile color differentiation (blue, rose, emerald, amber, indigo, slate)
- Component architecture:
  - `App.tsx`: Main application orchestrator
  - `AIPlanner.tsx`: AI planning orchestrator
  - `Dashboard.tsx`: University matching visualization
  - `SystemGuide.tsx`: University repository explorer
- Service layer:
  - `geminiService.ts`: AI integration with structured prompts
  - `universityData.ts`: Static university repository
  - `mockDb.ts`: LocalStorage-based data persistence
- TypeScript type definitions for all data structures
- Vite build configuration with environment variable support
- Lucide React icon library integration
- Recharts library for data visualization (prepared for future use)

### Technical Details
- React 19.2.3 with functional components and hooks
- TypeScript 5.8.2 with strict type checking
- Vite 6.2.0 for fast development and building
- Tailwind CSS utility-first styling approach
- Google Gemini API integration via `@google/genai` v1.33.0
- JSON schema validation for AI responses
- Responsive design with mobile-first breakpoints
- Micro-interactions and smooth transitions throughout UI

---

## Version Numbering Guide

- **Major (X.0.0)**: Breaking changes, major feature releases
- **Minor (0.X.0)**: New features, backwards compatible
- **Patch (0.0.X)**: Bug fixes, documentation updates

---

## Migration Notes

### Upgrading to 0.2.0
- No breaking changes
- New documentation files added (README.md, INFRASTRUCTURE.md)
- Review INFRASTRUCTURE.md for deployment options
- Review updated user flow documentation

### Upgrading to 0.1.0
- New authentication required - users need to register
- Assessment data structure added to profiles
- Profile history tracking enabled automatically

---

## Change Categories

### Added
New features, components, or functionality added to the project.

### Changed
Changes to existing functionality, APIs, or behavior.

### Deprecated
Features that are still available but will be removed in future versions.

### Removed
Features that have been completely removed from the project.

### Fixed
Bug fixes and error corrections.

### Security
Security-related updates and vulnerability patches.

---

## Contributors

- Development Team
- AI Assistance: Claude Opus 4.5

---

*For detailed implementation plans, see the `/docs` folder.*
