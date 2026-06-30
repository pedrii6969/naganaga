import { PrismaClient } from '@prisma/client'

// ─── Database client ───────────────────────────────────────────────────
// PRIMARY database: Neon (serverless PostgreSQL) — used in production
// (Vercel) and anywhere DATABASE_URL is a `postgresql://` URL.
//
// LOCAL DEV / SANDBOFF fallback: SQLite file — used when DATABASE_URL is a
// `file:` URL. This keeps the sandbox preview fully functional without a
// Postgres server. The dev client is generated from prisma/schema.dev.prisma
// into src/generated/dev-client.
//
// The two generated clients have identical model APIs, so we type `db` as the
// primary (postgres) client and cast the dev client to it.

const dbUrl = process.env.DATABASE_URL ?? 'file:./db/custom.db'
const isLocalFile = dbUrl.startsWith('file:')

function createClient(): PrismaClient {
  if (isLocalFile) {
    // Local sandbox: use the SQLite-generated dev client.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient: DevPrismaClient } = require('../generated/dev-client')
    return new DevPrismaClient() as unknown as PrismaClient
  }
  // Primary: Neon PostgreSQL — standard PrismaClient works with the pooled
  // connection string (no adapter needed).
  return new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['query'],
  })
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db = globalForPrisma.prisma ?? createClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
