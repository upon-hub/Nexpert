# Changelog

All notable changes to the Nexpert project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---
## [Unreleased] - 2026-11-21

### Changed — landing page rework (copy, layout, hero visual)
- **Copy (EN + ZH)** — shorter hero ("Which university doors are still open for your child?"), 26-word subtitle, new Why now / 3-step / trust sections. Script: `scripts/landing-copy-2026-11.py`.
- **CTA fix** — primary hero CTA said "See your doors" but opened the 8-question interest quiz. It now goes to sign-up; secondary CTA scrolls to the no-sign-up rank score calculator; the quiz is a text link under How it works.
- **New `components/landing/DoorWall.tsx`** — 12 arched doors (same arch as the Sunrise Door mark): open = sunrise through the arch, narrowing = door swinging shut, closed = locked. Tap/hover shows Why + Fix. Labelled "Sample student · illustrative". Auto-tours the non-open doors until the visitor interacts; respects `prefers-reduced-motion`.
- **Removed fabricated testimonials** (Sarah Chen / Michael Thompson / Emma Wilson with admission outcomes). Replaced with a rules-based trust section and a counsellor band.
- **Trust badges** — "GDPR compliant" → "Aligned with NZ Privacy Act 2020" (matches the privacy policy wording).
- **Footer + routes** — `/privacy`, `/terms`, `/about`, `/contact` were built but unrouted; now routed in `AppWrapper.tsx` and linked from a landing footer. Added to `sitemap.xml` with `/how-it-works`.
- **index.html** — new meta description/title, Open Graph + Twitter card, `public/og-image.png` (1200×630), `public/favicon.svg`, Google Fonts moved from `@import` to preconnect + `<link>`.

## [Unreleased] - 2026-08-31 (2)

### Fixed — the three assessments now actually inform AI planning
Reviewed whether RIASEC, Tahatū, and Curriculum Fit were "relevant to each other" for the AI-driven future/career path. They weren't: the real AI strategic-plan prompt (`api/src/services/ai/orchestrator.ts`) only ever saw curriculum, year level, degree/major target, and free-text interests — even though the full profile (assessment results included) was already being sent to it on every request. Separately, `services/recommendationService.ts` (the onboarding "suggested universities/majors/careers" step) was static hardcoded RIASEC-letter/Tahatū-category → lookup-table matching, not AI, despite its own docstring saying "In production, this would call Gemini."

- **`api/src/services/ai/promptContext.ts`** — new `buildAssessmentContextSnippet()`, shared by both prompts below: formats RIASEC Holland Code, Tahatū interest areas/career pathways, Curriculum Fit scores + best-fit + confidence (only when they differ from the student's current curriculum, it's called out explicitly), and an achievements-by-category summary.
- **Strategic plan** (`handleStrategicPlanRequest`) — now includes this snippet in its prompt, with an explicit instruction to use it for the strategic analysis, subject/pathway rationale, and university/major choices when present.
- **New: assessment recommendations** — `POST /api/ai/assessment-recommendations` (`api/src/routes/ai.ts`, `aiProxyService.ts`, `handleAssessmentRecommendationsRequest` in `orchestrator.ts`, new `ASSESSMENT_RECOMMENDATIONS_SYSTEM_PROMPT`) makes a real, filtered, rate-limited, token-tracked model call grounded in the student's actual RIASEC/Tahatū results to produce suggested universities/majors/career matches + reasoning.
- **`services/recommendationService.ts`** — `generateAIRecommendations()` now calls the new endpoint first, falling back to the original static lookup tables (kept, unchanged) if the AI call fails — offline/rate-limited/no-provider-configured never blocks onboarding.
- **`components/AssessmentWizard.tsx`** — `handleRIASECComplete`/`handleTahatuComplete` merged into one `finalizeResults()` path (removes ~50 lines of duplication), now async with a brief "Analyzing your results…" step while the AI call resolves.
- Refactored the Gemini-structured-output-or-generic-provider-with-JSON-fallback logic (previously only in `handleStrategicPlanRequest`) into a shared `runJsonTask()` helper, used by both prompt handlers.
- Widened `EduTaskType`/`feature`/`loadRoutingPolicy`/`logTokenUsage` to a third value, `assessment_recommendations` (routes to the `'assessment'` `ai_usage.request_type` bucket the schema comment already anticipated).
- **Verified end-to-end** with Playwright against local Postgres: completed the real 18-question RIASEC assessment, watched `/api/ai/assessment-recommendations` fire, get rejected by the (locally unconfigured) Gemini key, and fall back to static recommendations without the wizard hanging or erroring. Directly verified `buildAssessmentContextSnippet()`'s output formatting against a sample profile with all three assessments + achievements.

---
## [Unreleased] - 2026-08-31

### Added — Curriculum fit engine (NCEA / IB / Cambridge suitability)
- **api/src/services/curriculumFitEngine.ts** — deterministic, AI-free scoring of how well a student's actual data (RIASEC results, performance metrics, subject/extracurricular load, year level) matches each curriculum. Same pattern as `doorsStatusEngine.ts`: pure functions, no I/O, every score traceable to a named weighted factor with a stated rationale. 4 factors: workload capacity (0.35), academic rigor readiness (0.30), research/independent-inquiry aptitude from RIASEC (0.20), breadth-vs-depth preference from RIASEC spread (0.15). Also returns a `switchFeasibility` flag driven by year level (credits banked from Y11 on).
- **POST/GET /api/profiles/:profileId/curriculum-fit** (api/src/routes/assessments.ts) — recomputes from the profile's own stored data (no new user answers needed) and persists into `assessment_profile.curriculumFit`; GET returns the last computed result.
- **types.ts** — `CurriculumFitResult` / `CurriculumFitFactorScore`, added as `AssessmentProfile.curriculumFit`.
- **services/apiClient.ts** — `curriculumFitApi.compute()` / `.get()`.
- Confidence rating (Low/Medium/High) is honest about data coverage — it only counts RIASEC + performance metrics as "rich" signals, since `achievements`/`skillLevels` on `StudentProfile` are not yet persisted columns on `student_profiles` (see Known gaps below).

- **components/CurriculumFitCard.tsx** — new, wired into `components/ProfileReview.tsx` (the live profile-editing screen): shows the three scores, best-fit badge, confidence, switch-feasibility note, and an expandable per-factor rationale breakdown, with a Recalculate action.

### Fixed — consumer app profile CRUD was entirely disconnected from the backend
Investigating the above turned up two blocking, pre-existing issues, both fixed in this change:
- There is no "CAST4" model anywhere in this codebase. The only prior NCEA/IB/Cambridge comparison logic was a static, non-personalized effort table (`services/curriculumEffortService.ts` / `components/guides/CurriculumComparison.tsx`), and it — along with `components/AssessmentResults.tsx` and `components/Dashboard.tsx` (+ `pathDashboards/*`) — was never imported from `App.tsx`, so none of it was reachable in the live app.
- The consumer app's live profile CRUD (`App.tsx`, `components/ProfileManager.tsx`, `components/ProfileReview.tsx`, `components/ProfileHistory.tsx`) ran entirely on `services/mockDb.ts` (browser localStorage, client-generated `s${Date.now()}` ids) — it never called `/api/profiles`, contradicting the "No mock databases... that's gone" note in `CLAUDE.md`. Separately, `/api/profiles` itself returned raw snake_case Postgres rows (`current_year_level`, `target_universities`, ...) while the frontend's `StudentProfile` type is camelCase — so even a correct API call would have produced `undefined` fields everywhere.
- **Migrated the whole profile CRUD path onto the real API**: `App.tsx`, `ProfileManager.tsx`, `ProfileReview.tsx`, `ProfileHistory.tsx` now call `profilesApi`/`curriculumFitApi` (`services/apiClient.ts`) instead of `mockDb`/`profileHistoryService`. Deleted both now-dead files (`services/mockDb.ts`, `services/profileHistoryService.ts`) — profile revisions are recorded server-side (`profile_revisions` table) on every `PATCH /api/profiles/:id`, so client-side revision tracking is gone too.
- **api/src/db/fieldMaps.ts** — added `toCamelRow`/`toCamelRows`, a shallow snake_case→camelCase transform for DB rows (JSONB column contents are left alone — they're already camelCase from `JSON.stringify`'d frontend objects). Applied to every `student_profiles`/`profile_revisions` row returned by `api/src/routes/profiles.ts` and `api/src/routes/assessments.ts`.
- Fixed a related staleness bug this surfaced: `ProfileManager` only fetched its list on mount, so a profile created via the wizard (or edited via `ProfileReview`) never appeared without a manual page reload, since `ProfileManager` stays mounted underneath the wizard modal / across view changes. `App.tsx` now bumps a `profilesRefreshToken` (used as `ProfileManager`'s `key`) after both flows to force a refetch.
- **Verified end-to-end** against a local Postgres instance with Playwright: login → add student (wizard) → profile persisted via the real API and appears in the list → open in Profile Review → Curriculum Fit card computes and displays live NCEA/IB/Cambridge scores with rationale.

---
## [Unreleased] - 2026-07-09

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
