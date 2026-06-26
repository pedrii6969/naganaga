import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserSession } from '@/lib/session'

// Returns the current user session + the matching booking/draw details so the
// home page can show the "booking confirmed" panel with the user's name and
// phone.
export async function GET(req: NextRequest) {
  try {
    const session = await getUserSession(req)
    if (!session) {
      return NextResponse.json({ loggedIn: false })
    }

    const booking = await db.booking.findUnique({
      where: { id: session.bookingId },
      include: { draw: true },
    })

    return NextResponse.json({
      loggedIn: true,
      user: { phone: session.phone, name: session.name },
      booking: booking
        ? {
            id: booking.id,
            createdAt: booking.createdAt,
            drawName: booking.draw?.name ?? null,
            drawTime: booking.draw?.time ?? null,
            series: booking.draw?.series ?? null,
            number: booking.draw?.number ?? null,
            drawDate: booking.draw?.drawDate ?? null,
          }
        : null,
    })
  } catch (e) {
    console.error('User session failed', e)
    return NextResponse.json({ loggedIn: false })
  }
}
