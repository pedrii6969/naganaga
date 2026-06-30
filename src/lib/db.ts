import { config as dotenvConfig } from 'dotenv'
import { PrismaClient } from '@prisma/client'

// Force-load `.env` with override so the file's DATABASE_URL wins over any
// stale shell env var (the sandbox injects a file: URL into the shell that
// would otherwise shadow the Neon URL in .env).
// On Vercel there is no .env file, so this is a no-op and Vercel's env vars
// are used directly.
dotenvConfig({ override: true })

// ─── Database client ───────────────────────────────────────────────────
// PRIMARY database: Neon (serverless PostgreSQL) — used in production
// (Vercel) and anywhere DATABASE_URL is a `postgresql://` URL.
//
// LOCAL DEV / SANDBOX FALLBACK: SQLite file — used when DATABASE_URL is a
// `file:` URL. The dev client is generated from prisma/schema.dev.prisma
// into src/generated/dev-client.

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
