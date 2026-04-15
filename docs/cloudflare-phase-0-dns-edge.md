# Phase 0 – DNS and Edge Protection (Low Risk)

**Goal**: Move domain, DNS, SSL, and basic WAF to Cloudflare while keeping Vercel/Render/Supabase/Upstash as origins. No application code changes required.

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

### 3. DNS records (origin unchanged)

Keep your app and API pointing to current hosts:

| Type  | Name   | Content                          | Proxy status | Purpose                    |
|-------|--------|----------------------------------|--------------|----------------------------|
| CNAME | www    | cname.vercel-dns.com (or similar)| —            | Frontend (Vercel)          |
| CNAME | api    | nexpert-api.onrender.com         | —            | API (Render)               |

- If you use **Vercel** for the frontend, keep the CNAME to Vercel as per their docs (or use A/AAAA records they provide).
- For **Render**, keep the API subdomain pointing to your Render service URL.
- **Proxy status**: You can enable the orange cloud (proxy) for `www` and `api` to get DDoS protection and caching; ensure Render allows requests from Cloudflare IPs if you proxy the API.

### 4. SSL/TLS

1. In Cloudflare: **SSL/TLS** → **Overview**.
2. Set encryption mode to **Full** or **Full (strict)** so traffic Cloudflare ↔ origin is encrypted.
3. For **Full (strict)**, ensure your origin (Vercel, Render) has a valid certificate (they usually do).

### 5. Basic WAF (optional but recommended)

1. **Security** → **WAF** → enable **OWASP Core Ruleset** (or managed ruleset) if available on your plan.
2. **Security** → **Settings**:
   - **Security Level**: Medium (or Low for fewer false positives at first).
   - **Bot Fight Mode**: On (Free plan) to reduce simple bots.
3. **Scrape Shield** or similar: enable as desired (e.g. hotlink protection).

### 6. CORS and API (if proxying API through Cloudflare)

- If `api.nexpert.co.nz` is proxied through Cloudflare to Render, confirm Render’s `FRONTEND_URL` and CORS allow your frontend origin (e.g. `https://www.nexpert.co.nz` or `https://nexpert.co.nz`).
- No change to Render env vars if you only switch DNS to Cloudflare; only if you change the frontend origin (e.g. later move to Pages).

### 7. Verify

- [ ] Visit `https://yourdomain` and confirm the app loads.
- [ ] Call `https://api.yourdomain/health` (or your API health URL) and confirm 200 and expected body.
- [ ] In Cloudflare **Analytics** → **Traffic**, confirm requests are visible after some traffic.

---

## Outcome

- DNS, SSL, and optional WAF are handled by Cloudflare.
- Frontend and API still run on Vercel and Render; no code or deploy changes.
- You can proceed to **Phase 1** (Frontend to Cloudflare Pages) when ready.

---

*Next: [Phase 1 – Frontend to Cloudflare Pages](./cloudflare-pages-setup.md)*
