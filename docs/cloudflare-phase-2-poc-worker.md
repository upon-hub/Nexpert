# Phase 2 – PoC Worker (Health + Universities)

**Goal**: Run a small subset of API routes on Cloudflare Workers to validate runtime, cold-start, and patterns. No database migration yet; health returns static JSON, universities return a minimal static list (can add KV/D1 later).

---

## What’s in the PoC

| Route | Purpose |
|-------|--------|
| `GET /health` | Health check; returns `{ status, timestamp, worker, environment }`. |
| `GET /api/universities` | Minimal list of 3 universities (PoC); can later be backed by KV or D1. |

---

## Local setup

### 1. Install dependencies

From repo root:

```bash
cd workers
npm install
```

### 2. Run locally

```bash
npm run dev
```

- Worker runs at `http://localhost:8787`.
- Try: `curl http://localhost:8787/health` and `curl http://localhost:8787/api/universities`.

### 3. Deploy

```bash
npx wrangler login   # once
npm run deploy
```

- Deployed URL: `https://nexpert-api.<your-subdomain>.workers.dev`.
- Optional: add custom domain (e.g. `api.nexpert.co.nz`) in Cloudflare **Workers & Pages** → **nexpert-api** → **Settings** → **Domains & Routes**.

---

## Subdomain split (optional)

To run Workers alongside the existing Render API:

1. **Custom domain**: Point `api.nexpert.co.nz` to the Worker (e.g. **Workers & Pages** → **nexpert-api** → **Triggers** → **Custom Domain** → `api.nexpert.co.nz`).
2. **Frontend**: Set `VITE_API_URL` to `https://api.nexpert.co.nz/api` when you want to use the Worker for the PoC routes.
3. **Routing**: This Worker only implements `/health` and `/api/universities`. All other paths (e.g. `/api/auth`, `/api/profiles`) still need to go to Render. Options:
   - Use a single Worker that proxies unknown routes to Render (Phase 4), or
   - Keep two origins and have the frontend call Worker URL for universities/health and Render URL for the rest until Phase 4.

---

## Adding KV or D1 later

- **KV**: Create namespace `wrangler kv:namespace create CACHE`, add `id` to `wrangler.toml` under `[[kv_namespaces]]`, then in code use `c.env.CACHE` to read/write cached university list or config.
- **D1**: Create DB `wrangler d1 create nexpert-db`, add binding in `wrangler.toml`, then run migrations and use `c.env.DB.prepare(...)` in the Worker.

---

## Outcome

- Workers runtime validated; cold-start and latency acceptable.
- Ready for Phase 3 (data migration design) and Phase 4 (port more routes to Workers).

---

*Previous: [Phase 1 – Frontend to Cloudflare Pages](./cloudflare-pages-setup.md)*  
*Next: [Phase 3 – Data migration design](./cloudflare-phase-3-data-migration.md)*
