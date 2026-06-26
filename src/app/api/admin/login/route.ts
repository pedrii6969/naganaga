import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  ADMIN_COOKIE_NAME,
  createAdminToken,
} from '@/lib/auth'

// Admin login with the fixed operator credentials. On success we set an
// httpOnly cookie (for same-origin) AND return the signed token in the JSON
// body so the client can store it in localStorage and send it via the
// x-admin-token header. The header path is what makes auth work inside the
// cross-origin preview iframe where sameSite=lax cookies are not sent.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const username = String(body?.username ?? '').trim()
    const password = String(body?.password ?? '').trim()

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      return NextResponse.json(
        { ok: false, error: 'Invalid admin credentials.' },
        { status: 401 },
      )
    }

    const token = createAdminToken({ username, role: 'admin' })
    const cookieStore = await cookies()
    cookieStore.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return NextResponse.json({ ok: true, username, token })
  } catch (e) {
    console.error('Admin login failed', e)
    return NextResponse.json(
      { ok: false, error: 'Something went wrong.' },
      { status: 500 },
    )
  }
}
