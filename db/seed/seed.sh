#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
set -a; [ -f .env ] && source .env; set +a
: "${DB_PASSWORD:?DB_PASSWORD is required in .env}"
docker compose exec -T -e MYSQL_PWD="$DB_PASSWORD" mysql-db mysql -uroot < db/seed/seed.sql
echo "SmartCourier sample data seeded."
