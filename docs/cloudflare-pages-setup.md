# Phase 1 – Frontend to Cloudflare Pages

**Goal**: Host the Nexpert React (Vite) frontend on Cloudflare Pages with the existing build. The API continues to run on Render; `VITE_API_URL` points to Render.

---

## Prerequisites

- [ ] Phase 0 complete (DNS on Cloudflare optional but recommended)
- [ ] GitHub repo connected to Cloudflare account (or use direct upload)
- [ ] Local build succeeds: `npm run build` → `dist/`

---

## Option A: Connect GitHub (recommended)

### 1. Create Pages project

1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select **GitHub** and authorize; choose repo **upon-hub/Nexpert** (or your fork).
3. Configure build:
   - **Project name**: `nexpert` (or `nexpert-frontend`).
   - **Production branch**: `main`.
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: leave empty (repo root).
4. **Environment variables** (Add variable):
   - `VITE_API_URL` = `https://nexpert-api.onrender.com/api` (or your Render API URL; no trailing slash).
   - `VITE_STRIPE_PUBLIC_KEY` = your Stripe publishable key.
   - `VITE_PAYPAL_CLIENT_ID` = your PayPal client ID (if used).
   - `VITE_GOOGLE_CLIENT_ID` = Google OAuth client ID (optional).
   - `VITE_APPLE_CLIENT_ID` = Apple Service ID (optional).
   - Add any other `VITE_*` vars your app expects (see `.env.example` or README).
5. Click **Save and Deploy**. Wait for the first build.

### 2. Custom domain

1. After first deploy: **Custom domains** → **Set up a custom domain**.
2. Add `www.nexpert.co.nz` or `nexpert.co.nz` (or both).
3. Cloudflare will show DNS instructions; if the zone is already on Cloudflare (Phase 0), it will add the CNAME for you.
4. SSL is automatic.

### 3. Preview deployments

- Every push to a branch (e.g. `develop`) triggers a preview deploy.
- Preview URL format: `https://<commit-hash>.nexpert.pages.dev` (or your project name).
- Use these for QA before merging to `main`.

---

## Option B: Deploy via Wrangler CLI

1. Install Wrangler (if not already): `npm install -g wrangler` or `npx wrangler`.
2. Log in: `npx wrangler login`.
3. Create project (once): `npx wrangler pages project create nexpert`.
4. Build and deploy from repo root:
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name=nexpert
   ```
5. Set env vars in Dashboard: **Workers & Pages** → **nexpert** → **Settings** → **Environment variables** (for production and preview), then redeploy so the build has access to `VITE_*` at build time.

---

## Post-deploy checks

- [ ] Production URL loads (e.g. `https://nexpert.pages.dev` or custom domain).
- [ ] Login/signup and API calls work (frontend uses `VITE_API_URL` → Render).
- [ ] No mixed content or CORS errors in browser console.
- [ ] Update Render’s `FRONTEND_URL` to your new Pages URL (e.g. `https://nexpert.pages.dev` or `https://www.nexpert.co.nz`) so CORS and redirects work.

---

## Outcome

- Frontend is on Cloudflare Pages with global CDN.
- Backend remains on Render; no API code changes.
- Next: **Phase 2** – PoC Worker for a subset of API routes (e.g. `/health`, `/api/universities`).

---

*Previous: [Phase 0 – DNS and edge protection](./cloudflare-phase-0-dns-edge.md)*  
*Next: [Phase 2 – PoC Worker](./cloudflare-phase-2-poc-worker.md)*
