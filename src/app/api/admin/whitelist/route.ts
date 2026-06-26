import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import {
  ADMIN_COOKIE_NAME,
  verifyToken,
  type AdminSession,
} from '@/lib/auth'

async function requireAdmin() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  const session = verifyToken<AdminSession>(token)
  return session && session.type === 'admin' && session.role === 'admin'
}

// List all whitelisted users (phone + name) that are allowed to log in.
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const users = await db.whitelistedUser.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { bookings: true } } },
  })
  return NextResponse.json({ users })
}

// Add a phone + name combo to the login whitelist.
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json().catch(() => ({}))
  const phone = String(body?.phone ?? '').trim().replace(/[^\d+]/g, '')
  const name = String(body?.name ?? '').trim()

  if (!phone || !name) {
    return NextResponse.json(
      { error: 'Phone and name are required.' },
      { status: 400 },
    )
  }

  // upsert so re-adding the same phone just updates the name.
  const user = await db.whitelistedUser.upsert({
    where: { phone },
    update: { name },
    create: { phone, name },
  })

  return NextResponse.json({ ok: true, user })
}
