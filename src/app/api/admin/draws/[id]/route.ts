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

// Update an existing draw (e.g. change the winning number / series / status).
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json().catch(() => ({}))

  const data: Record<string, unknown> = {}
  if (typeof body.name === 'string') data.name = body.name.trim()
  if (typeof body.time === 'string') data.time = body.time.trim()
  if (typeof body.series === 'string')
    data.series = body.series.trim().toUpperCase()
  if (typeof body.number === 'string') data.number = body.number.trim()
  if (typeof body.drawDate === 'string') data.drawDate = body.drawDate
  if (typeof body.status === 'string') data.status = body.status
  if (typeof body.prize === 'string') data.prize = body.prize
  if (typeof body.order === 'number') data.order = body.order
  if (typeof body.active === 'boolean') data.active = body.active

  const draw = await db.lotteryDraw.update({ where: { id }, data })
  return NextResponse.json({ ok: true, draw })
}

// Delete a draw slot entirely.
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  await db.lotteryDraw.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
