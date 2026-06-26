import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import {
  USER_COOKIE_NAME,
  verifyToken,
  type UserSession,
} from '@/lib/auth'

// Returns the current user session + the matching booking/draw details so the
// home page can show the "booking confirmed" panel with the user's name and
// phone.
export async function GET() {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(USER_COOKIE_NAME)?.value
    const session = verifyToken<UserSession>(token)

    if (!session || session.type !== 'user') {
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
