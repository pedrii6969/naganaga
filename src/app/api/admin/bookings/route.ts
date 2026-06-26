import { NextResponse } from 'next/server'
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

// List all bookings (user logins) so the admin can see who booked which draw.
export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const bookings = await db.booking.findMany({
    orderBy: { createdAt: 'desc' },
    include: { draw: true },
    take: 200,
  })
  return NextResponse.json({
    bookings: bookings.map((b) => ({
      id: b.id,
      phone: b.phone,
      name: b.name,
      createdAt: b.createdAt,
      drawName: b.draw?.name ?? null,
      series: b.draw?.series ?? null,
      number: b.draw?.number ?? null,
    })),
  })
}
