#!/usr/bin/env bash
# One-command setup for the Nexpert counsellor MVP demo.
# Spins up Postgres + API + web, runs migrations, seeds the demo cohort.
#
# Usage: ./deploy/demo/setup-demo.sh
# Re-running is safe (idempotent — seed wipes prior demo data first).

set -euo pipefail
cd "$(dirname "$0")/../.."   # project root

ENV_FILE="deploy/demo/.env.demo"
COMPOSE_FILE="deploy/demo/docker-compose.demo.yml"

if [ ! -f "$ENV_FILE" ]; then
  echo "→ Creating $ENV_FILE from template..."
  cp deploy/demo/.env.demo.example "$ENV_FILE"
  echo "  (Edit $ENV_FILE to set GEMINI_API_KEY if you want live AI briefs.)"
fi

echo "→ Building containers..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" build

echo "→ Starting services..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" up -d

echo "→ Waiting for API to be healthy..."
for i in {1..30}; do
  if docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T api curl -sf http://localhost:3001/health > /dev/null 2>&1; then
    echo "  API healthy."
    break
  fi
  sleep 2
done

echo "→ Running migrations + seeding demo cohort..."
docker compose -f "$COMPOSE_FILE" --env-file "$ENV_FILE" exec -T api npm run demo:reset

echo ""
echo "============================================================"
echo "  ✓ Nexpert counsellor MVP demo is ready"
echo "============================================================"
echo "  URL:    http://localhost:${WEB_PORT:-8080}/counsellor"
echo "  Login:  demo@nexpert.nz / demo"
echo ""
echo "  Stop:    docker compose -f $COMPOSE_FILE --env-file $ENV_FILE down"
echo "  Reseed:  docker compose -f $COMPOSE_FILE --env-file $ENV_FILE exec api npm run db:seed:demo"
echo "  Logs:    docker compose -f $COMPOSE_FILE --env-file $ENV_FILE logs -f api"
echo "============================================================"
