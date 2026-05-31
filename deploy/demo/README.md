# Nexpert Counsellor MVP — Deployment & Demo Guide

This package gives you a **demo-ready** counsellor product to screenshare with NZ/AU
school counsellors. It is designed around the **demo → sell → build** principle:
show first, sell next, build the rest after a pilot is signed.

## What it does

A school careers counsellor signs in and sees:

1. **Cohort dashboard** — every student in the school, scored across 12 university
   "doors" (entry pathways like UoA Medicine, Otago Health Sci, etc.) with status
   (OPEN / NARROWING / CLOSED) and trajectory (STABLE / IMPROVING / AT_RISK / BEHIND).
   The top of the screen shows the triage queue counts.
2. **Student detail** — all 12 doors for one student, the rationale for each
   status, plus a 26-week timeline chart of how status has evolved.
3. **Parent-meeting brief** — one button generates a 5-point AI brief for an
   upcoming parent meeting. Uses Gemini 2.5 Flash, with a deterministic fallback
   if no API key is set.

Demo data is **seeded** (187 fake students at "Westlake Demo High School") so
the screens look full and credible the moment you log in. The doors engine
itself is **deterministic** — the numbers you see are computed from real
NCEA / IB / Cambridge thresholds, not made up.

---

## Quick start (any Ubuntu / VPS / Azure VM / Mac with Docker)

Requires: Docker + Docker Compose v2.

```bash
# from project root
./deploy/demo/setup-demo.sh
```

That script will:
1. Create `deploy/demo/.env.demo` from the template if absent.
2. Build the three containers (Postgres, API, web).
3. Start the stack.
4. Run migrations (`db:migrate`, `db:migrate:ai`, `db:migrate:doors`, `db:migrate:counsellor`).
5. Seed door definitions and the demo cohort.

When it finishes you'll see:

```
URL:    http://localhost:8080/counsellor
Login:  demo@nexpert.nz / demo
```

---

## What's in the box

| Component | Where |
|---|---|
| Postgres 16 | container `db`, port 5433 on host |
| Express API | container `api`, port 3001 on host |
| Vite + nginx (React) | container `web`, port 8080 on host |
| Counsellor login | `demo@nexpert.nz / demo` |
| Seed: 1 school, 187 students, 26 weeks of door history | runs automatically |

---

## Deployment targets

### Option A — Local laptop / single Ubuntu VPS

Just run `./deploy/demo/setup-demo.sh`. Done. Total disk: ~1.5 GB images.
Total RAM: ~600 MB. Suitable for any $5/mo VPS.

For a public URL, point a domain at the host and put nginx or Caddy in front
of `http://localhost:8080` (TLS termination).

### Option B — Azure VM

1. Spin up an Ubuntu 22.04 VM (B1ms is enough — 2 vCPU, 2 GB RAM).
2. Open ports 80, 443, 22 in the NSG.
3. SSH in. Install Docker:
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   ```
4. Clone repo, run `./deploy/demo/setup-demo.sh`.
5. Front with Caddy for free TLS:
   ```bash
   sudo apt install -y caddy
   echo "demo.your-domain.com {
     reverse_proxy localhost:8080
   }" | sudo tee /etc/caddy/Caddyfile
   sudo systemctl reload caddy
   ```

Cost: ~NZ$25/mo all-in (B1ms + bandwidth).

### Option C — Cloudflare Pages + separate API host

The frontend is a static Vite build — `npm run build` outputs `dist/` which
deploys to Cloudflare Pages directly. The API runs anywhere (Render, Fly.io,
the Azure VM above, etc.). Set `VITE_API_URL` at Pages build time to the API
public URL. This matches the project's longer-term Cloudflare-first target.

### Option D — Already running Postgres elsewhere

Set `DATABASE_URL` in `.env.demo` to your existing Postgres connection string
and remove the `db` service from the compose file. Useful if you already have
Supabase or Neon set up.

---

## Customizing the demo

Before a real meeting you can rename the school to match the counsellor's
school for a stronger pitch:

```bash
# in deploy/demo/.env.demo
DEMO_SCHOOL_NAME=Auckland Grammar School

# then re-seed (takes ~30 seconds)
docker compose -f deploy/demo/docker-compose.demo.yml --env-file deploy/demo/.env.demo \
  exec api npm run db:seed:demo
```

You can also adjust cohort size and history depth:

```bash
DEMO_COHORT_SIZE=240
DEMO_WEEKS_HISTORY=52
```

---

## Adding a real Gemini key (for live AI parent briefs)

The parent-brief endpoint works without an API key — it falls back to a
deterministic brief built from the doors engine output. For the live demo you
probably want the AI version (it's noticeably more polished).

1. Get a Gemini API key: https://aistudio.google.com/apikey
2. In `deploy/demo/.env.demo`, set:
   ```
   GEMINI_API_KEY=AIza...your_key_here
   ```
3. Restart the API:
   ```bash
   docker compose -f deploy/demo/docker-compose.demo.yml --env-file deploy/demo/.env.demo \
     restart api
   ```

Cost per brief: ~NZ$0.001. You will not notice it on your bill.

---

## Demo script (12 minutes)

1. **0:00** — Show login screen. *"This is what a Year 13 careers counsellor at a typical NZ school sees."*
2. **0:30** — Cohort dashboard. Pause on the four summary cards. *"23 students at risk this week. Last term, finding these took your team how long?"*
3. **2:00** — Click filter → Door = `med_auckland`. *"These are the 18 students whose Medicine pathway is at risk. Their UCAT prep status and Chemistry projections in one view."*
4. **4:00** — Click any AT_RISK student.
5. **4:30** — Student detail view. Show the 12 doors, then scroll to the history chart. *"This is auditable — every status change is logged. Parents can ask 'why?' and you have an answer."*
6. **7:00** — Click **Generate parent meeting brief**. Live AI generation (~8 sec).
7. **8:00** — Show the brief. *"This took 8 seconds. Doing it by hand takes 30 minutes. With 400 students per counsellor, that's 200 hours per term."*
8. **9:00** — Close modal. Walk back to cohort dashboard.
9. **10:00** — Pitch the pilot. *"3 NZ schools, Term 3, free. 30-min weekly check-in. If you see value, we discuss pricing for 2027."*
10. **11:00** — Ask for the verbal yes.
11. **12:00** — Send follow-up email summary within the hour.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `npm run demo:reset` says door_definitions empty | The doors seed didn't run. Re-run: `docker compose ... exec api npm run db:seed:doors` |
| Login fails with "Invalid credentials" | Demo cohort wasn't seeded. Run: `docker compose ... exec api npm run db:seed:demo` |
| Cohort is empty | Same as above — re-seed. |
| Parent brief shows "fallback" | `GEMINI_API_KEY` is missing or invalid. See section above. |
| Port 8080 already in use | Edit `WEB_PORT` in `.env.demo` and restart. |
| `JWT_SECRET must be at least 32 characters` | Lengthen `JWT_SECRET` in `.env.demo`. |

---

## What this is NOT (yet)

- Real auth (no MFA, no SSO). Demo only.
- Real roster import (no KAMAR/Sentral sync — that's the post-pilot build).
- Real-time updates (counsellor sees the cohort as of seed/last manual refresh).
- Multi-school management UI (the data model supports it; the UI lands you on school[0]).
- Mobile-optimized. Designed for desktop demo on the counsellor's screen.

These are intentional gaps. Build them when a school signs the pilot.

---

## File map (what was added)

```
api/src/db/migrations/0003_counsellor_mvp.sql      schema for schools, counsellors, sessions
api/src/db/migrate-counsellor.ts                   migration runner
api/src/db/seed-demo-cohort.ts                     seed 187 students + 26 weeks history
api/src/middleware/counsellorAuth.ts               opaque-token auth
api/src/services/cohortService.ts                  cohort + student detail queries
api/src/services/parentBriefService.ts             Gemini brief generation (+ fallback)
api/src/routes/counsellor.ts                       all /api/counsellor/* routes
api/src/index.ts                                   wires the router in
api/package.json                                   adds db:migrate:counsellor, db:seed:demo, demo:reset

services/counsellorApi.ts                          frontend API client
components/counsellor/CounsellorApp.tsx            shell
components/counsellor/CounsellorLogin.tsx          login screen
components/counsellor/CohortDashboard.tsx          screen 1 — triage
components/counsellor/StudentDetailView.tsx        screen 2 — student detail + history
components/counsellor/ParentBriefModal.tsx         screen 3 — AI brief
AppWrapper.tsx                                     adds /counsellor/* route

deploy/demo/Dockerfile.api                         API container
deploy/demo/Dockerfile.web                         frontend container (Vite build + nginx)
deploy/demo/nginx.conf                             SPA + /api proxy
deploy/demo/docker-compose.demo.yml                full stack
deploy/demo/.env.demo.example                      env template
deploy/demo/setup-demo.sh                          one-command setup
deploy/demo/README.md                              this file
```

## Next steps after first pilot signed

1. Replace seed data with real CSV roster import.
2. Add KAMAR API integration (NZ) or Sentral API (AU).
3. Schedule the weekly `door_status_snapshots` job (currently only backfilled).
4. Add school-level outcomes report for principal demos.
5. Build the parent upsell layer (use existing consumer app — just add school SSO).
