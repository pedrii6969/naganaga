import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getAdminSession } from '@/lib/session'

async function requireAdmin(req: NextRequest) {
  const session = await getAdminSession(req)
  return !!session
}

// List all whitelisted users (phone + name) that are allowed to log in.
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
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
  if (!(await requireAdmin(req))) {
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
