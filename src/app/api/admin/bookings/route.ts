import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getAdminSession } from '@/lib/session'

// List all bookings (user logins) so the admin can see who booked which draw.
export async function GET(req: NextRequest) {
  const session = await getAdminSession(req)
  if (!session) {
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
