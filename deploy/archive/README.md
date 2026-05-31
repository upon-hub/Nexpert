# Archived legacy deployment scripts

These scripts target the **pre-migration single-VPS architecture** (Ubuntu + nginx + PM2 + on-host Postgres). They are kept for historical reference only and are not part of any current deployment path.

| File | What it did | Replaced by |
|---|---|---|
| `setup-vps.sh` | Bootstrap a fresh Ubuntu VM with nginx, Postgres, Redis, Node, certbot, ufw | `deploy/demo/setup-demo.sh` for the demo stack; Cloudflare-first deployment per `docs/CLOUDFLARE-MIGRATION-START-HERE.md` for production |
| `ecosystem.config.js` | PM2 process manager config for running the API as `nexpert-api` on the VPS | Docker compose for the demo; Cloudflare Workers for production |
| `backup.sh` | Daily Postgres dump + gzip + 7-day retention, run via root cron | Supabase automatic backups (interim); Cloudflare D1 point-in-time recovery (target) |

**Do not run these.** They reference paths (`/var/www/nexpert`, `/var/backups/nexpert`, `/var/log/nexpert`) and a Postgres-on-host setup that no longer exists.

For the current paths, see the project root [`README.md`](../../README.md) and [`INFRASTRUCTURE.md`](../../INFRASTRUCTURE.md).
