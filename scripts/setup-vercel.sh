#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────
#  Nagaland State Lottery — Neon (PostgreSQL) deploy setup
#  Pushes the Prisma schema to your Neon database so the app has tables
#  + default lottery draws before the first request.
#
#  USAGE:
#    ./scripts/setup-vercel.sh
#
#  PREREQUISITES:
#    1. A Neon project created (https://neon.tech — free)
#    2. DATABASE_URL set to your Neon POOLED connection string:
#         postgresql://<user>:<pass>@ep-<id>-pooler.<region>.aws.neon.tech/<db>?sslmode=require
#    OR pass it inline:
#         DATABASE_URL="postgresql://..." ./scripts/setup-vercel.sh
# ─────────────────────────────────────────────────────────────────────────
set -euo pipefail

echo "╔══════════════════════════════════════════════════════════╗"
echo "║  Nagaland Lottery — Neon PostgreSQL Database Setup      ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo ""

# Validate env var
if [ -z "${DATABASE_URL:-}" ]; then
  echo "✗ DATABASE_URL is not set."
  echo "  Get your Neon pooled connection string from:"
  echo "    https://console.neon.tech → your project → Connection Details"
  echo "  (use the one with '-pooler' in the host)"
  echo ""
  echo "  Then run:"
  echo "    DATABASE_URL=\"postgresql://...\" ./scripts/setup-vercel.sh"
  exit 1
fi

if [[ "${DATABASE_URL}" != postgresql://* ]]; then
  echo "✗ DATABASE_URL doesn't look like a Neon Postgres URL."
  echo "  It should start with 'postgresql://' (got: ${DATABASE_URL:0:20}...)"
  echo "  Note: this setup script is for the PRODUCTION Neon database."
  echo "  For local sandbox dev, a SQLite file is used automatically."
  exit 1
fi

echo "✓ DATABASE_URL = ${DATABASE_URL}"
echo ""

echo "→ Pushing Prisma schema to Neon (creates tables + seeds default draws)..."
bun run db:push
echo ""

echo "╔══════════════════════════════════════════════════════════╗"
echo "║  ✓ Neon database ready!                                 ║"
echo "║                                                         ║"
echo "║  Next steps:                                            ║"
echo "║  1. Set DATABASE_URL in Vercel → Settings → Env Vars    ║"
echo "║     (same Neon pooled connection string)                ║"
echo "║  2. Deploy:  git push  (or  vercel --prod)              ║"
echo "║  3. Login as admin (Admin button) to add users & draws  ║"
echo "║     — all changes persist forever on Neon.              ║"
echo "╚══════════════════════════════════════════════════════════╝"
