#!/usr/bin/env bash
# One-command setup for the Nexpert live stack.
# Spins up Postgres + Redis + API + web, runs migrations, seeds live data.
#
# Usage: ./deploy/live/setup-live.sh
# Re-running is safe; seeding is idempotent.

set -euo pipefail
cd "$(dirname "$0")/../.."

ENV_FILE="deploy/live/.env.live"
COMPOSE_FILE="deploy/live/docker-compose.live.yml"

if [ ! -f "$ENV_FILE" ]; then
  echo "→ Creating $ENV_FILE from template..."
  cp deploy/live/env.live.example "$ENV_FILE"
  if command -v openssl >/dev/null 2>&1; then
    secret=$(openssl rand -hex 32)
    dbpass=$(openssl rand -hex 16)
    perl -0pi -e "s/^JWT_SECRET=.*/JWT_SECRET=$secret/m; s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$dbpass/m; s|^DATABASE_URL=.*|DATABASE_URL=postgresql://nexpert:$dbpass@db:5432/nexpert_live|m" "$ENV_FILE"
  fi
  echo "  Edit $ENV_FILE if you need to add real AI/payment/email credentials."
fi

echo "→ Stopping any existing demo/live stack that may be holding the ports..."
docker compose -f deploy/demo/docker-compose.demo.yml --env-file deploy/demo/.env.demo down --remove-orphans >/dev/null 2>&1 || true
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" down --remove-orphans >/dev/null 2>&1 || true

echo "→ Building containers..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" build

echo "→ Starting services..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d --remove-orphans

echo "→ Waiting for API to be healthy..."
for i in {1..30}; do
  if docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T api curl -sf http://localhost:3001/health >/dev/null 2>&1; then
    echo "  API healthy."
    break
  fi
  sleep 2
done

echo "→ Running migrations + live seed..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T api npm run live:reset

echo ""
echo "============================================================"
echo "  ✓ Nexpert live stack is ready"
echo "============================================================"
echo "  URL:    https://nexpert.co.nz"
echo "  Stop:   docker compose -f $COMPOSE_FILE --env-file $ENV_FILE down"
echo "  Logs:   docker compose -f $COMPOSE_FILE --env-file $ENV_FILE logs -f api"
echo "============================================================"
