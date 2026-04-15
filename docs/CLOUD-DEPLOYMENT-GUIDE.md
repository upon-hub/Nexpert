# Nexpert Cloud Deployment Guide

**Step-by-step guide to deploy Nexpert live with GitHub integration and mobile-friendly access**

---

## Recommended Stack (Easy + Free Tier)

| Service | Purpose | Free Tier | Why |
|---------|---------|-----------|-----|
| **Vercel** | Frontend (React) | ✅ Generous | Best Git integration, instant previews, mobile-friendly |
| **Render** | Backend API (Node.js) | ✅ 750 hrs/mo | Simple Node.js deployment, auto-deploy from GitHub |
| **Supabase** | PostgreSQL Database | ✅ 500MB | Managed Postgres, no server to maintain |
| **Upstash** | Redis (rate limiting) | ✅ 10K cmds/day | Serverless Redis, works with existing code |

**Total cost: $0/month** for MVP. Scale up as you grow.

---

## Prerequisites

- [ ] GitHub account
- [ ] Vercel account (free) - [vercel.com](https://vercel.com)
- [ ] Render account (free) - [render.com](https://render.com)
- [ ] Supabase account (free) - [supabase.com](https://supabase.com)
- [ ] Upstash account (free) - [upstash.com](https://upstash.com)
- [ ] Stripe account (for payments)
- [ ] Resend account (for emails)
- [ ] Google AI Studio key (for Gemini)

---

## Part 1: Push to GitHub

### Step 1.1: Commit and push your code

```powershell
cd c:\nexpert

# Stage all changes
git add .

# Commit (adjust message if needed)
git commit -m "Add cloud deployment config and SchoolReportUpload updates"

# Push to GitHub
git push origin main
```

### Step 1.2: Verify on GitHub

1. Go to **https://github.com/upon-hub/Nexpert**
2. Confirm your latest commit appears
3. Enable **GitHub Actions** (optional, for CI later)

---

## Part 2: Supabase (PostgreSQL Database)

### Step 2.1: Create project

1. Go to [supabase.com](https://supabase.com) → **Start your project**
2. Sign in with GitHub
3. Click **New Project**
4. Name: `nexpert`
5. Set a strong database password (save it!)
6. Region: Choose closest to your users (e.g. **Sydney** for NZ/AU)
7. Click **Create new project**

### Step 2.2: Get connection string

1. In Supabase dashboard → **Project Settings** (gear icon)
2. **Database** → **Connection string** → **URI**
3. Copy the URI. It looks like:
   ```
   postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres
   ```
4. Replace `[YOUR-PASSWORD]` with your database password
5. Add `?sslmode=require` at the end for SSL:
   ```
   postgresql://postgres.xxx:password@...supabase.com:6543/postgres?sslmode=require
   ```
6. **Save this** – you'll need it for Render

### Step 2.3: Run migrations

**Option A – Local (recommended):**
```powershell
cd c:\nexpert\api
$env:DATABASE_URL="your-supabase-uri-with-sslmode=require"
npm run db:migrate
```

**Option B – Supabase SQL Editor:**
1. Supabase dashboard → **SQL Editor**
2. Copy contents of `api/src/db/schema.sql`
3. Run it (Supabase may already have `pgcrypto`; ignore that error if it appears)
4. Run `api/src/db/gdpr-schema.sql` if it exists

---

## Part 3: Upstash (Redis)

### Step 3.1: Create database

1. Go to [console.upstash.com](https://console.upstash.com)
2. **Create Database**
3. Name: `nexpert-redis`
4. Region: Same as Supabase (e.g. **ap-southeast-1**)
5. Click **Create**

### Step 3.2: Get Redis URL

1. After creation → **REST API** tab
2. Copy **UPSTASH_REDIS_REST_URL** and **UPSTASH_REDIS_REST_TOKEN**
3. For standard Redis client, use the **Redis** tab:
   - Copy the connection string: `rediss://default:xxx@xxx.upstash.io:6379`
   - This is your `REDIS_URL`

---

## Part 4: Render (Backend API)

### Step 4.1: Create Web Service

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. **New +** → **Web Service**
3. Connect your GitHub → select **upon-hub/Nexpert** repo
4. Configure:
   - **Name**: `nexpert-api`
   - **Region**: Singapore (closest to NZ)
   - **Branch**: `main`
   - **Root Directory**: `api`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`

### Step 4.2: Add environment variables

In Render → **Environment** tab, add:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `3001` (or leave default) |
| `FRONTEND_URL` | `https://your-app.vercel.app` (update after Part 5) |
| `DATABASE_URL` | Your Supabase connection string |
| `REDIS_URL` | Your Upstash Redis URL |
| `JWT_SECRET` | Generate: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ENCRYPTION_KEY` | Same as above (64 hex chars) |
| `GEMINI_API_KEY` | Your Google AI key |
| `STRIPE_SECRET_KEY` | `sk_live_...` or `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | From Stripe webhook |
| `STRIPE_PREMIUM_PRICE_ID` | Your Stripe price ID |
| `STRIPE_FAMILY_PRICE_ID` | Your Stripe price ID |
| `RESEND_API_KEY` | Your Resend key |
| `FROM_EMAIL` | `noreply@yourdomain.com` |

### Step 4.3: Deploy

1. Click **Create Web Service**
2. Wait for first deploy (~3–5 min)
3. Copy your API URL: `https://nexpert-api.onrender.com`

### Step 4.4: Stripe webhook

1. Stripe Dashboard → **Developers** → **Webhooks**
2. Add endpoint: `https://nexpert-api.onrender.com/api/webhooks/stripe`
3. Select events: `checkout.session.completed`, `customer.subscription.*`, `invoice.*`
4. Copy **Signing secret** → add as `STRIPE_WEBHOOK_SECRET` in Render

---

## Part 5: Vercel (Frontend)

### Step 5.1: Import project

1. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**
2. Import **upon-hub/Nexpert** from GitHub
3. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (project root)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### Step 5.2: Environment variables

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://nexpert-api.onrender.com/api` |
| `VITE_GEMINI_API_KEY` | (optional, if used client-side) |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID (optional) |
| `VITE_APPLE_CLIENT_ID` | Apple Service ID (optional) |
| `VITE_APPLE_REDIRECT_URI` | Apple callback URI (must match Apple config) |

### Step 5.3: Deploy

1. Click **Deploy**
2. Wait ~2 min
3. Your app: `https://nexpert-xxx.vercel.app`

### Step 5.4: Update Render FRONTEND_URL

1. Render → nexpert-api → **Environment**
2. Set `FRONTEND_URL` = `https://nexpert-xxx.vercel.app`
3. **Save** → triggers redeploy

---

## Part 6: Custom Domain (Optional)

### Vercel

1. Project → **Settings** → **Domains**
2. Add `nexpert.co.nz` or `www.nexpert.co.nz`
3. Update DNS as instructed

### Render

1. Web Service → **Settings** → **Custom Domain**
2. Add `api.nexpert.co.nz`
3. Update DNS CNAME

---

## Quick Reference: URLs After Setup

| What | URL |
|------|-----|
| Live app | `https://nexpert.co.nz` |
| API | `https://api.nexpert.co.nz` |
| GitHub repo | `https://github.com/upon-hub/Nexpert` |

---

## GitHub + Mobile Workflow

### Track changes on GitHub

- Every `git push` triggers:
  - **Vercel**: New frontend deploy
  - **Render**: New API deploy
- Use **GitHub mobile app** to see commits and status
- Use **Vercel mobile app** to check deploy status

### Use Claude on mobile

1. Open your live URL in mobile browser
2. Or use **Claude mobile app** and share the URL when asking about the app
3. Claude can reference your public GitHub repo for context

---

## Troubleshooting

### API returns 503

- Render free tier sleeps after 15 min inactivity
- First request after sleep takes ~30–60 sec
- Consider upgrading to paid ($7/mo) for always-on

### CORS errors

- Ensure `FRONTEND_URL` in Render matches your Vercel URL exactly (no trailing slash)
- Include `https://` in the URL

### Database connection failed

- Supabase: Use **Connection pooling** URI (port 6543) for serverless
- Add `?sslmode=require` to connection string

### Redis errors

- Upstash free tier: 10K commands/day
- If exceeded, rate limiting may fail (app still works, just allows requests)

---

## Cost Summary

| Stage | Monthly Cost |
|-------|--------------|
| MVP (free tiers) | $0 |
| Production (always-on API) | ~$7 (Render) |
| With custom domain | +$12/year |
| Scale (Supabase Pro, etc.) | $25+ |

---

## Related

- [**Cloudflare migration – start here**](./CLOUDFLARE-MIGRATION-START-HERE.md) — plan summary and step-by-step P0→P6.
- [Cloudflare architecture comparison (Current vs Full Cloudflare vs Hybrid)](./cloudflare-architecture-comparison.md) — pros/cons and migration trade-offs.
- **Cloudflare migration (phased)**  
  - [Phase 0 – DNS and edge](./cloudflare-phase-0-dns-edge.md)  
  - [Phase 1 – Pages (frontend)](./cloudflare-pages-setup.md)  
  - [Phase 2 – PoC Worker](./cloudflare-phase-2-poc-worker.md)  
  - [Phase 3 – Data migration design](./cloudflare-phase-3-data-migration.md)  
  - [Phase 4 – API rewrite in Workers](./cloudflare-phase-4-api-rewrite.md)  
  - [Phase 5 – Monitoring and email](./cloudflare-phase-5-monitoring-email.md)  
  - [Phase 6 – Decommission legacy](./cloudflare-phase-6-decommission.md)

---

*Last updated: February 2025*
