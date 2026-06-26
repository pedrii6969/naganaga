import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'

// Database client that works in BOTH environments:
//   - Local dev:  DATABASE_URL="file:./db/custom.db"  (libsql reads the local
//                  SQLite file directly, so prisma db push + the app share it)
//   - Vercel:     DATABASE_URL="libsql://<your-db>.turso.io"
//                  DATABASE_AUTH_TOKEN="<turso token>"
//                 (Turso is a serverless SQLite-compatible DB that persists
//                  forever and is writable on Vercel's read-only filesystem.)
const url = process.env.DATABASE_URL ?? 'file:./db/custom.db'
const authToken = process.env.DATABASE_AUTH_TOKEN

// PrismaLibSQL takes the libsql *config* (url + optional authToken), not a
// pre-built client instance. It creates its own client internally.
const adapter = new PrismaLibSQL(
  authToken ? { url, authToken } : { url },
)

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
