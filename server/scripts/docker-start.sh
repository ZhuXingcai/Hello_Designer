#!/bin/sh
set -e

if [ "$USE_MOCK" = "true" ]; then
  echo "[Docker] USE_MOCK=true; skipping database migrations"
else
  echo "[Docker] Running database migrations"
  npx drizzle-kit migrate
fi

exec node server/dist/index.js
