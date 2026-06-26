import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME, verifyToken, type AdminSession } from '@/lib/auth'

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  const session = verifyToken<AdminSession>(token)

  if (!session || session.type !== 'admin' || session.role !== 'admin') {
    return NextResponse.json({ loggedIn: false })
  }

  return NextResponse.json({ loggedIn: true, username: session.username })
}
