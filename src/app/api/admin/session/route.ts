import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/session'

export async function GET(req: NextRequest) {
  const session = await getAdminSession(req)
  if (!session) {
    return NextResponse.json({ loggedIn: false })
  }
  return NextResponse.json({ loggedIn: true, username: session.username })
}
