# Refactor Follow-ups (post v0.7.0)

Work intentionally deferred from the 2026-05-02 audit/refactor pass. Each task is small enough to land in its own PR with focused review. Roughly ordered by value-to-effort.

Source plan: `~/.claude/plans/and-swirling-umbrella.md`. Full diff in CHANGELOG.md `[0.7.0]`.

---

## Backend — finish the patterns started in v0.7.0

These reuse the helpers (`ApiError`, `asyncHandler`, `applyDynamicUpdate`, `getUserWithSubscription`, `constants.ts`) already shipped. Each route conversion is mechanical and should not change behavior — diff size is the only risk.

- [ ] **Migrate `routes/users.ts` to `asyncHandler` + `ApiError`** (4 handlers). Pattern: see `routes/auth.ts`.
- [ ] **Migrate `routes/profiles.ts` to `asyncHandler` + `ApiError`** (6 handlers). Note `PATCH /:id` already uses `applyDynamicUpdate`; just remove try/catch + replace `res.status().json()` with thrown `ApiError`.
- [ ] **Migrate `routes/coupons.ts`** (5 handlers).
- [ ] **Migrate `routes/gdpr.ts`** (~10 handlers — biggest one). Watch for the verification-token + email side-effects in `/delete/confirm`.
- [ ] **Migrate `routes/subscriptions.ts`, `routes/referrals.ts`, `routes/aiConfig.ts`** (smaller, similar pattern).
- [ ] **`routes/paypal.ts` (494 lines)** — *not* a simple migration. Webhook signature verification + tier mapping + referral processing are tangled. Recommend splitting into `services/paypalService.ts` (business logic) + thin route file before applying the error-handler pattern.

- [ ] **Replace inline magic numbers with `config/constants.ts` constants** across routes (cookie maxAges in `subscriptions.ts:159-161`, password reset TTL in any remaining call sites, etc.). `auth.ts` already done as exemplar.

- [ ] **Split `services/gdprService.ts` (610 lines)**. Decompose into `gdpr/{consent,export,deletion,audit,encryption,privacySettings}.ts`. Will also let you unit-test individual concerns.

---

## Frontend — finish the god-component decomposition

Foundation shipped (`FormField`, `useApi`, `ErrorBoundary`, `AsyncBoundary`, `DataTable`, `useSchoolReportProcessing` hook as exemplar). Each component below should be decomposed into ≤ 300-line files following the same hook-extraction-then-presentation-split pattern.

- [ ] **`components/SchoolReportUpload.tsx` (828 → ≤ 300)**. Hook (`useSchoolReportProcessing`) already exists in `hooks/`. Remaining: inline it into the component, then carve out:
  - `components/schoolReport/UploadDropzone.tsx`
  - `components/schoolReport/PasteInput.tsx`
  - `components/schoolReport/ParsingProgress.tsx`
  - `components/schoolReport/SubjectEditor.tsx`
  - `components/schoolReport/ReportCharts.tsx` (the recharts viz)
- [ ] **`components/guides/CurriculumComparison.tsx` (1034)**. Extract `useQuizState`, `services/recommendationEngine.ts`, `<ComparisonGrid>`, `<RecommendationCard>`.
- [ ] **`components/onboarding/OnboardingFlow.tsx` (873)**. Each step into its own component; shared step state into context or `useReducer`.
- [ ] **`components/ui/StepWizard.tsx` (744)**. This is supposed to be the *generic* wizard — shrink it to a real primitive (state + slot-based step rendering); push wizard-specific UI into callers.
- [ ] **`components/onboarding/GuidedTour.tsx` (719)**. Extract animation/keyframes to `index.css`; tour-step config to a data file.
- [ ] **`components/guides/IBGuide.tsx` (753)** and **`components/guides/CambridgeGuide.tsx` (699)**. These are mostly static prose — move content to MDX or JSON, render with a small reusable `<GuideBody>`.
- [ ] **`App.tsx` (878)**. After the auth-routing migration in `AppWrapper.tsx`, the remaining state machine in `App.tsx` (7 view modes, 15+ state vars) should split into route components and a `context/AppViewContext.tsx`.

- [ ] **Migrate at least 3 forms to `<FormField>`** (currently zero callers — primitive is built but unused). Suggested first targets: `LoginForm`, `SignupWizard`, the wizard step inputs in `App.tsx`.

- [ ] **Migrate at least 3 fetch sites to `useApi()`** (zero callers). Suggested: `AIPlanner.tsx` (currently has bare `loading` state, no error UI), `ProfileReview.tsx`, `Dashboard.tsx`.

- [ ] **Wrap risky route subtrees in `<ErrorBoundary>`**. Currently only the top-level `RouteTree` in `AppWrapper.tsx` is wrapped. Add boundaries around `<App />` itself and around heavy lazy-loaded routes so a crash in one view doesn't blank the whole app.

- [ ] **Lazy-load remaining heavy data** (`data/universities.ts`, 701 lines). Currently still in main bundle because 8 files import it statically. Convert callers (`App.tsx`, `services/recommendationService.ts`, `services/universityData.ts`, etc.) to dynamic `await import()` from inside their actions. Should knock another ~80 kB off the main chunk.

- [ ] **Move inline `<style>` blocks to `index.css`** (`@layer utilities`). Found in `GuidedTour.tsx`, `OnboardingFlow.tsx`, `TahatuAssessment.tsx`, `StepWizard.tsx` — at least 10 occurrences. Mixing inline styles with Tailwind makes overrides unpredictable.

---

## D1 / Workers migration prep

- [ ] **Apply `workers/migrations/0001_ai_doors.sql` to remote D1** when the D1 database is provisioned. Until then, the migration file is unverified — run `wrangler d1 execute --local --file=workers/migrations/0001_ai_doors.sql` to smoke-test against a local SQLite first.
- [ ] **Implement `updated_at` setting in app code for SQLite paths**. SQLite has no AFTER UPDATE trigger that can mutate the same row, so every Workers `UPDATE` against a table with `updated_at` must include `updated_at = datetime('now')` explicitly. Postgres triggers handle it for the Express path. Add a lint rule or codemod when the Workers route handlers are written.
- [ ] **Make `services/*` runtime-agnostic** (target: works under both Node/Express and Cloudflare Workers). Today services freely use `query()` (pg Pool) and `console.error`. For Workers, swap to a runtime-injected DB client. Pattern: each service exports a factory that takes a DB binding, current modules re-export pre-bound versions for the Express side.

---

## Reliability & cost (D-series leftovers)

- [ ] **Track Anthropic prompt-cache deltas in `ai_usage`**. `tokenUsage.ts` extracts `input_tokens` (which already excludes cache reads) but does not yet record `cache_creation_input_tokens` / `cache_read_input_tokens`. Add columns to `ai_usage` (`tokens_cache_write`, `tokens_cache_read`) and update `pricing.ts` to apply `cacheWriteUsd` / `cacheReadUsd` separately.
- [ ] **Verify the per-model prices in `pricing.ts`** before billing reports go live. Numbers were sourced 2026-04-01 and are illustrative; double-check against current provider pricing pages.
- [ ] **Persist `ai_usage_records` aggregates per subscription period** (table exists in `0001_ai_config.sql` but is not written to). A nightly job should sum `ai_usage` rows into the period bucket so the admin panel doesn't COUNT on a growing table.
- [ ] **Wire Sentry into `errorHandler.ts` and `<ErrorBoundary>`** when the Sentry account is provisioned (per `memory/project_support_stack.md`).

---

## i18n decision

- [ ] **Te Reo Māori**: either (a) ship `locales/mi.json` with translations and add the toggle to `LanguageSwitcher`, or (b) remove `'mi'` from `types.ts` and the DB CHECK constraint. Currently the type accepts it but selecting it falls back to English — confusing for users.

---

## Testing baseline (separate workstream)

The audit explicitly excluded test coverage. Before the next round of refactors, consider:

- [ ] Vitest + a few `routes/*.test.ts` smoke tests using a Postgres test container (so the next route migration round has a safety net).
- [ ] React Testing Library setup + a smoke test per lazy route in `AppWrapper.tsx`.
- [ ] Add `npm test` to CI so refactors that pass `tsc` but break behavior fail loudly.
