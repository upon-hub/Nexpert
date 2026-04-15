# Security verification checklist

Use this list to verify security controls after deployment or major changes.

## Auth & tokens

- [ ] API fails to start if `JWT_SECRET` is unset or shorter than 32 characters.  
  **Verify:** From `api/`, run `JWT_SECRET= node dist/index.js` (or `npx tsx src/index.ts`) and confirm the process exits with an error; then set a 32+ char secret and confirm startup succeeds.
- [ ] No JWT or auth token is returned in JSON body for login/register; auth is cookie-only (HttpOnly, Secure, SameSite=Lax).
- [ ] Worker auth cookies include `Secure`; JWT signing uses `iss`, `aud`, `jti` where implemented.

## AI & PII

- [ ] Frontend bundle does not contain `GEMINI_API_KEY`, `OPENAI_API_KEY`, or other LLM keys (search built assets).
- [ ] All AI flows (strategic plan, chat, parse report) go through backend `/api/ai/*` with auth and rate limiting.
- [ ] `PII_ENCRYPTION_KEY` is set in production when PII encryption is used; API or GDPR service fails fast if encryption is used without it.

## Payments & webhooks

- [ ] PayPal webhook signature is verified via PayPal’s verify-webhook-signature API; invalid signature returns 401.
- [ ] PayPal webhook handler uses raw request body for verification; `/api/paypal/webhook` is mounted with `express.raw()`.
- [ ] Webhook events are stored with unique `event_id` and processed idempotently (duplicate event_id skips reprocessing).

## GDPR & data lifecycle

- [ ] GDPR delete flow removes `profile_revisions` by `student_id` (not `profile_id`) before deleting `student_profiles`.
- [ ] Dev-mode email logging redacts recipient and does not log full HTML body.

## Infra & backups

- [ ] Backup script does not include `.env` in plain tarballs (or env backups are encrypted).
- [ ] DB password for backups comes from environment or `.pgpass`, not from a hardcoded value in the script.

## Monitoring (recommended)

- Alert on repeated PayPal webhook verification failures.
- Alert on high rate of auth failures or 429s from auth routes.
- Review logs for PII; ensure production logging does not persist full query text or email content.
