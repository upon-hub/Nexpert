# Deployment Handoff — Fly.io API + Cloudflare Pages frontend

Production-grade demo stack with auto-deploy on every push. Sydney region (~30ms to Auckland), free-tier eligible, full GitHub Actions CI/CD.

```
┌─────────────────────────────────────────────────────────────────┐
│  GitHub push to deploy branch                                   │
│   │                                                             │
│   ├─→  .github/workflows/deploy-api-fly.yml                     │
│   │      → flyctl deploy (Sydney) → release_command runs        │
│   │        migrations → new VM swaps in → /health check         │
│   │                                                             │
│   └─→  .github/workflows/deploy-web-pages.yml                   │
│          → npm ci + npm run build → wrangler pages deploy       │
│            → live at https://<project>.pages.dev                │
└─────────────────────────────────────────────────────────────────┘
```

---

## One-time setup (do these once, in this order)

### A. Fly.io — create the API app and Postgres

Run these on your laptop (or any machine with `flyctl`).

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Sign up + log in (opens browser)
fly auth signup    # or `fly auth login` if you already have an account

# From repo root, create the app using fly.toml in this repo
fly launch --copy-config --name nexpert-demo-api --region syd --no-deploy
# When prompted:
#   - "Would you like to set up a Postgres database now?"  → Yes (Development tier, free)
#   - "Would you like to set up an Upstash Redis database?" → No
#   - "Create .dockerignore?" → No (we already have one)

# Set secrets (these never go in the repo)
fly secrets set JWT_SECRET="$(openssl rand -hex 32)"
fly secrets set GEMINI_API_KEY="placeholder-or-real-key"
fly secrets set STRIPE_SECRET_KEY="sk_test_stub_demo"
fly secrets set STRIPE_WEBHOOK_SECRET="whsec_stub_demo"
fly secrets set RESEND_API_KEY="re_stub_demo"
fly secrets set ADMIN_EMAILS="demo@nexpert.nz"
# After Pages is set up (Section C), come back and add:
fly secrets set FRONTEND_URL="https://<project>.pages.dev"

# Grab a deploy token for GitHub Actions
fly tokens create deploy
# Output looks like: FlyV1 fm2_xxxxxxxxxx
# Copy this — you'll paste it into GitHub Secrets as FLY_API_TOKEN
```

### B. GitHub — add the secrets and variables

In the repo on github.com → **Settings** → **Secrets and variables** → **Actions**.

**Secrets** (encrypted, never visible after creation):

| Secret | Source | Used by |
|---|---|---|
| `FLY_API_TOKEN` | `fly tokens create deploy` output above | API workflow |
| `CLOUDFLARE_API_TOKEN` | See Section C | Pages workflow |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard right sidebar | Pages workflow |

**Variables** (visible in workflow logs — these are not secret):

| Variable | Example value | Used by |
|---|---|---|
| `PAGES_PROJECT_NAME` | `nexpert` | Pages workflow |
| `API_URL` | `https://nexpert-demo-api.fly.dev/api` | Pages workflow (becomes `VITE_API_URL`) |

### C. Cloudflare — create Pages project + API token

1. Sign in at https://dash.cloudflare.com
2. **Workers & Pages** → **Create** → **Pages** → **Direct Upload** → name it (e.g. `nexpert`). This creates an empty project; the GitHub Actions workflow will deploy into it.
   - (You can also use the Git-connected option, but skip it — we're driving deploys from Actions instead, so the build logs live with the rest of the CI.)
3. Get your **Account ID** from the right sidebar of the Workers & Pages page (looks like `a1b2c3d4...`). Save it as the `CLOUDFLARE_ACCOUNT_ID` GitHub secret.
4. **My Profile** (top right) → **API Tokens** → **Create Token** → use the **"Edit Cloudflare Workers"** template, then narrow scope:
   - Permissions: `Account` → `Cloudflare Pages` → `Edit`
   - Account Resources: include only the account you just used
   - Click **Continue to summary** → **Create Token**
   - Copy the token. Save it as `CLOUDFLARE_API_TOKEN` GitHub secret.
5. (After first deploy) Add custom domain: project → **Custom domains** → add `demo.nexpert.co.nz` (or whatever you bought). DNS auto-configures if the domain is on Cloudflare.

### D. Trigger the first deploys

Push any commit to the deploy branch, or run the workflows manually:

```bash
# Or in GitHub UI: Actions → "Deploy API to Fly.io" → Run workflow
```

Watch in **Actions** tab. Both should go green in ~5 minutes.

### E. One-time: seed the counsellor demo cohort

After the first successful API deploy, seed the 187-student demo cohort. **Don't put this in the release_command** — every deploy would wipe and re-seed.

```bash
fly ssh console --app nexpert-demo-api -C "npm run db:seed:demo"
```

Now log in at `https://<project>.pages.dev/counsellor` with `demo@nexpert.nz / demo`. Done.

---

## Day-to-day operations

### Deploying changes
Every push to the deploy branch auto-deploys the relevant side:
- API or `fly.toml` or `Dockerfile.api` changes → triggers `deploy-api-fly.yml`
- Any other code (components, services, data) → triggers `deploy-web-pages.yml`

Workflows are independent — frontend can deploy while API stays put, and vice versa.

### Watching deploys
- GitHub: **Actions** tab → click the running workflow
- Fly: `fly logs --app nexpert-demo-api` (live tail) or `fly status`
- Pages: Cloudflare dashboard → your project → **Deployments**

### Updating secrets
```bash
# API secret
fly secrets set GEMINI_API_KEY="real-key-here" --app nexpert-demo-api
# Triggers a deploy automatically

# Pages env var (e.g. switching API URL)
# Update the GitHub Variable API_URL, then re-run the Pages workflow
```

### Rolling back
```bash
# API: roll back to a prior release
fly releases --app nexpert-demo-api
fly deploy --image registry.fly.io/nexpert-demo-api:deployment-XXXX --app nexpert-demo-api

# Pages: previous deployments are retained — promote one from
# Cloudflare dashboard → your project → Deployments → Rollback
```

### Connecting to the database
```bash
fly postgres connect --app nexpert-demo-api-db
# Drops you into a psql shell
```

### Manually running migrations (rarely needed)
The `release_command` in `fly.toml` runs migrations on every deploy. To run them outside a deploy:
```bash
fly ssh console --app nexpert-demo-api -C "npm run db:migrate"
```

### Re-seeding the demo cohort
```bash
fly ssh console --app nexpert-demo-api -C "npm run db:seed:demo"
```

### Customizing the demo school name before a sales meeting
```bash
fly secrets set DEMO_SCHOOL_NAME="Auckland Grammar School" --app nexpert-demo-api
fly ssh console --app nexpert-demo-api -C "npm run db:seed:demo"
# Demo cohort is now rebranded for that school in ~30 sec
```

---

## Costs

| Service | Free tier covers | First-paid tier |
|---|---|---|
| Fly.io API VM (shared-cpu-1x, 512MB) | 3 VMs free until ~$5/mo total usage | ~$2/mo per always-on VM (auto-stop saves cost) |
| Fly.io Postgres (Development) | 1 GB storage, 1 shared-cpu, 256MB RAM | $0 (this tier is permanently free) |
| Cloudflare Pages | Unlimited bandwidth, 500 builds/mo | $20/mo Workers Paid plan (only if you need >500 builds) |
| Cloudflare DNS / TLS / custom domain | Free | Free |
| **Demo total** | **NZ$0/month** | NZ$5–15/mo at active-pilot scale |

`auto_stop_machines = "stop"` in `fly.toml` shuts the API VM down when idle, then auto-starts on next request (~2s cold start). That's why an unused demo costs effectively nothing.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| GitHub Actions "FLY_API_TOKEN not set" | Add the secret per Section B; re-run the workflow |
| `flyctl deploy` fails with "app not found" | Run Section A (`fly launch --copy-config`) first |
| API deploys but `/health` returns 503 | Check `fly logs` — usually missing secret. Set it and `fly deploy` again. |
| Pages build fails on `npm run build` | Ensure GitHub `vars.API_URL` is set; check Actions log for the actual error |
| Counsellor login "Invalid credentials" | Demo cohort wasn't seeded — run Section E |
| Demo cohort empty | Same — run `fly ssh console -C "npm run db:seed:demo"` |
| `fly ssh console` hangs | The auto-stopped VM is starting up; wait 5s and retry |
| 502 from `<project>.pages.dev` | First Pages deploy hasn't finished — check Actions / Cloudflare dashboard |

---

## What's NOT in this setup (intentional)

- **No Redis** — the consumer app's rate limiting depends on it but the counsellor demo doesn't. If you wire up the full consumer flow on this deploy, add `fly redis create` and set `REDIS_URL`.
- **No real Stripe / PayPal** — stubbed env vars satisfy startup validation. Wire up real keys when the family product goes paid.
- **No staging environment** — single production app for the demo. Promote to a `staging` Fly app + `staging.pages.dev` if you start running pilots in parallel.
- **No backup automation** — Fly Postgres dev tier doesn't ship with PITR. For a real pilot, upgrade to Fly Postgres production tier (~NZ$25/mo, includes daily backups + WAL).

These are all the right deferrals for a demo-first wedge. Add them when a pilot signs.
