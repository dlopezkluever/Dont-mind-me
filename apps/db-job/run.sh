#!/usr/bin/env bash
set -euo pipefail

if [ -z "${DATABASE_URL:-}" ]; then
  echo "DATABASE_URL not set" >&2
  exit 1
fi

# Run migrations then seed
npx prisma migrate deploy --schema=packages/database/prisma/schema.prisma
node packages/database/dist/src/seed.js
