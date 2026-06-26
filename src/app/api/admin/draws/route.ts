import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getAdminSession } from '@/lib/session'

async function requireAdmin(req: NextRequest) {
  const session = await getAdminSession(req)
  return !!session
}

// List ALL draws (including inactive) for the admin panel.
export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const draws = await db.lotteryDraw.findMany({
    orderBy: { order: 'asc' },
  })
  return NextResponse.json({ draws })
}

// Create a new draw slot.
export async function POST(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = await req.json().catch(() => ({}))
  const name = String(body?.name ?? '').trim()
  const time = String(body?.time ?? '').trim()
  const series = String(body?.series ?? '').trim().toUpperCase()
  const number = String(body?.number ?? '').trim()
  const drawDate = String(body?.drawDate ?? new Date().toISOString().slice(0, 10))
  const status = String(body?.status ?? 'Result Declared')
  const prize = String(body?.prize ?? 'Dear 1 Crore')
  const order = Number(body?.order ?? 0)
  const active = body?.active !== false

  if (!name || !time || !series || !number) {
    return NextResponse.json(
      { error: 'Name, time, series and number are required.' },
      { status: 400 },
    )
  }

  const draw = await db.lotteryDraw.create({
    data: { name, time, series, number, drawDate, status, prize, order, active },
  })
  return NextResponse.json({ ok: true, draw })
}
