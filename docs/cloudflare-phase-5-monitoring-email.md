# Phase 5 – Monitoring, Analytics, and Email Rationalization

**Goal**: Use Cloudflare observability for Workers and Pages; keep outbound transactional email via Resend (or similar); use Cloudflare Email Routing for inbound.

---

## 1. Monitoring and analytics

### Cloudflare built-in

- **Workers & Pages** → **Analytics**: requests, errors, status codes, bandwidth.
- **Workers** → **Metrics**: CPU time, subrequests, errors.
- **Logs**: **Workers** → **Logs** (Real-time or Logpush); use `console.log` / `c.log` or structured logging so it appears in Logpush if enabled.

### Optional: third-party

- **Sentry**: Add `@sentry/cloudflare` (or capture from frontend) for rich error tracking and stack traces.
- **Custom metrics**: Use Workers [Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/) or send metrics to an external system via `fetch`.

### Checklist

- [ ] Enable **Workers Analytics** and **Pages Analytics** in the Cloudflare dashboard.
- [ ] Add a health check (e.g. cron or external) that hits `GET /health` and alerts on non-200.
- [ ] Decide whether to add Sentry (or similar) for errors; document in runbook.

---

## 2. Email

### Inbound (Cloudflare Email Routing)

- **Email** → **Email Routing**: Add addresses (e.g. `support@nexpert.co.nz`, `noreply@nexpert.co.nz`) and forward to your mailbox or a worker (e.g. [Email Workers](https://developers.cloudflare.com/email-routing/email-workers/)).
- DNS for the domain is already on Cloudflare (Phase 0), so MX and routing records can be managed there.

### Outbound (transactional)

- **Keep using Resend** (or Mailchannels, SendGrid, etc.) from within the Worker:
  - In auth (e.g. welcome, verification, password reset) call Resend’s HTTP API via `fetch` from the Worker.
  - Store `RESEND_API_KEY` (and `FROM_EMAIL`) as Worker secrets.
- When Cloudflare’s outbound sending is production-ready and fits your needs, you can switch; until then, Resend is the recommended option.

### Checklist

- [ ] Configure **Email Routing** for inbound addresses.
- [ ] Set Worker secrets: `RESEND_API_KEY`, `FROM_EMAIL` (if not in vars).
- [ ] Implement or port “welcome” / “password reset” / “verification” emails in the Worker using Resend (if not already done in Phase 4).

---

## Outcome

- Basic monitoring and analytics from Cloudflare; optional Sentry.
- Inbound email via Cloudflare; outbound transactional email via Resend from the Worker.

---

*Previous: [Phase 4 – API rewrite](./cloudflare-phase-4-api-rewrite.md)*  
*Next: [Phase 6 – Decommission legacy](./cloudflare-phase-6-decommission.md)*
