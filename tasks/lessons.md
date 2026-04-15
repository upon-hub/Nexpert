# University Data Pipeline – Lessons

## Security & code rules (post–hardening)

- **No LLM keys or secrets in frontend code.** All AI calls go through backend `/api/ai/*` only; never expose `GEMINI_API_KEY`, `OPENAI_API_KEY`, or similar in the client bundle.
- **No `dangerouslySetInnerHTML`** (or untrusted markdown) without explicit security review.
- **No hardcoded passwords** in scripts or docs; use env vars, `.pgpass`, or generated values and document restore steps.
- **Auth:** JWT_SECRET is required at API startup (≥32 chars). Use HttpOnly + Secure cookies for SPA auth; do not store JWTs in localStorage.
- **PayPal webhooks:** Signature is verified via PayPal REST API; raw body required. Webhook events are idempotent by `event_id`.
- **GDPR deletion:** `profile_revisions` are deleted by `student_id` (not `profile_id`). PII_ENCRYPTION_KEY must be set for encryption; no random default.

## Data sources

- **NZ**: Universities NZ (official list of 8). No single course-level API; use institution admissions pages.
- **AU**: CRICOS (data.gov.au) for providers/courses; Study Australia for search. Minimum requirements and intakes on university sites.
- **UK**: UCAS course search + Discover Uni (entry context). UCAS Courses Data Service is licensed/API; public course search is scrape or manual.
- **US**: College Scorecard API and IPEDS for institutional/major data; deadlines and minimums on each institution’s site.

## Submenu URL patterns (for mapping)

- **Admissions**: Often `/study/apply`, `/admissions`, `/future-students`, `/undergraduate/apply`.
- **Programs/subjects**: Often `/courses`, `/study`, `/programs`, `/academics`.
- Prefer official university domain over third-party when recording `admissions_menu_url` and `programs_or_subjects_url`.

## Gaps and NOT_PUBLISHED

- Many institutions do not publish a single “open date”;
- Minimum entry and English requirements vary by course; use institution-level summary or NOT_PUBLISHED.
- Always store at least one `evidence_url` per filled field; use `NOT_PUBLISHED` when no official source.
