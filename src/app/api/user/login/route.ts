import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db } from '@/lib/db'
import {
  USER_COOKIE_NAME,
  createUserToken,
  type UserSession,
} from '@/lib/auth'

// User login: phone + name. Only phone+name combos that the admin has
// whitelisted are allowed to log in. On success a booking record is created
// (the "your booking is confirmed" ticket) and a signed session token is set
// (both as an httpOnly cookie and returned in the body for header-based auth).
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const phone = String(body?.phone ?? '').trim()
    const name = String(body?.name ?? '').trim()
    const drawId = body?.drawId ? String(body.drawId) : null

    if (!phone || !name) {
      return NextResponse.json(
        { ok: false, error: 'Phone number and name are required.' },
        { status: 400 },
      )
    }

    // Normalise phone: keep digits, allow a leading +.
    const normalisedPhone = phone.replace(/[^\d+]/g, '')

    // Check the admin whitelist. The match must be on BOTH phone and name so
    // the admin fully controls who can log in.
    const whitelisted = await db.whitelistedUser.findFirst({
      where: { phone: normalisedPhone },
    })

    if (!whitelisted || whitelisted.name.toLowerCase() !== name.toLowerCase()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Your details are not registered for this draw. Please contact the lottery office to register your number.',
        },
        { status: 403 },
      )
    }

    // Pick a draw: either the requested one, or the first active draw.
    let draw = await (drawId
      ? db.lotteryDraw.findUnique({ where: { id: drawId } })
      : Promise.resolve(null))
    if (!draw) {
      draw = await db.lotteryDraw.findFirst({
        where: { active: true },
        orderBy: { order: 'asc' },
      })
    }

    const booking = await db.booking.create({
      data: {
        phone: normalisedPhone,
        name: whitelisted.name,
        drawId: draw?.id ?? null,
        userId: whitelisted.id,
      },
    })

    const session: UserSession = {
      phone: normalisedPhone,
      name: whitelisted.name,
      bookingId: booking.id,
    }

    const token = createUserToken(session)
    const cookieStore = await cookies()
    cookieStore.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return NextResponse.json({
      ok: true,
      token,
      user: { phone: normalisedPhone, name: whitelisted.name },
      booking: {
        id: booking.id,
        drawName: draw?.name ?? null,
        drawTime: draw?.time ?? null,
        series: draw?.series ?? null,
        number: draw?.number ?? null,
        drawDate: draw?.drawDate ?? null,
      },
    })
  } catch (e) {
    console.error('User login failed', e)
    return NextResponse.json(
      { ok: false, error: 'Something went wrong. Please try again.' },
      { status: 500 },
    )
  }
}
