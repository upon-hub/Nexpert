# Phase 0 – DNS and Edge Protection (Low Risk)

**Goal**: Move domain, DNS, SSL, and basic WAF to Cloudflare. No existing frontend/API deployments — DNS for `www` and `api` gets wired up during P1 (Pages) and P2 (Worker). No application code changes required at P0.

---

## Prerequisites

- [ ] Cloudflare account ([dash.cloudflare.com](https://dash.cloudflare.com))
- [ ] Access to your domain’s registrar (where the domain is registered) or use Cloudflare Registrar

---

## Checklist

### 1. Add site to Cloudflare

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com).
2. **Add a site** → enter your domain (e.g. `nexpert.co.nz`).
3. Select the **Free** plan (sufficient for DNS + basic WAF).
4. Cloudflare will scan existing DNS records; review and confirm.

### 2. Update nameservers at registrar

1. Cloudflare will show **two nameservers** (e.g. `xxx.ns.cloudflare.com`, `yyy.ns.cloudflare.com`).
2. At your domain registrar (where you bought the domain), replace the current nameservers with Cloudflare’s.
3. Wait for propagation (often 5–60 minutes; up to 24–48 hours in rare cases).
4. In Cloudflare, use **DNS** → **Verify** until status shows “Active”.

### 3. DNS records (to be added during P1 / P2)

There is no existing frontend or API deployed — so at P0 the DNS zone just has the Cloudflare defaults (MX, verification records, etc.). `www` and `api` records are added automatically when:

- **P1** creates the Cloudflare Pages project and you add `www.nexpert.co.nz` as a custom domain → Pages wires the CNAME for you.
- **P2** deploys the Worker and you add `api.nexpert.co.nz` as a custom domain under **Workers & Pages** → your worker → **Settings** → **Domains**.

No manual CNAME entry is needed at P0.

### 4. SSL/TLS

1. In Cloudflare: **SSL/TLS** → **Overview**.
2. Set encryption mode to **Full** or **Full (strict)** so traffic Cloudflare ↔ origin is encrypted.
3. For **Full (strict)**, Cloudflare Pages and Workers both provide valid origin certificates automatically — no action needed at P0 or later phases.

### 5. Basic WAF (optional but recommended)

1. **Security** → **WAF** → enable **OWASP Core Ruleset** (or managed ruleset) if available on your plan.
2. **Security** → **Settings**:
   - **Security Level**: Medium (or Low for fewer false positives at first).
   - **Bot Fight Mode**: On (Free plan) to reduce simple bots.
3. **Scrape Shield** or similar: enable as desired (e.g. hotlink protection).

### 6. CORS and API

- No API is deployed at P0. CORS configuration happens at P2 when the Worker ships — set `FRONTEND_URL` as a Worker secret to match your Pages origin (e.g. `https://www.nexpert.co.nz`).

### 7. Verify

- [ ] `dig NS nexpert.co.nz` returns the two Cloudflare nameservers.
- [ ] Cloudflare dashboard shows the zone as **Active**.
- [ ] Visiting `https://nexpert.co.nz` shows a Cloudflare "no origin" placeholder page (expected — no app deployed yet; P1 fixes this).

---

## Outcome

- DNS, SSL, and optional WAF are handled by Cloudflare.
- DNS, SSL, and optional WAF are handled by Cloudflare.
- No frontend or API deployed yet — P1 ships the frontend to Pages, P2 ships the API to Workers.
- You can proceed to **Phase 1** (Frontend to Cloudflare Pages) when ready.

---

*Next: [Phase 1 – Frontend to Cloudflare Pages](./cloudflare-pages-setup.md)*
