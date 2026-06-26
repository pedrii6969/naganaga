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

// Delete a whitelisted user so they can no longer log in.
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  await db.whitelistedUser.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
