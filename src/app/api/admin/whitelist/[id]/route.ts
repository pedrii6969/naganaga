import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getAdminSession } from '@/lib/session'

async function requireAdmin(req: NextRequest) {
  const session = await getAdminSession(req)
  return !!session
}

// Delete a whitelisted user so they can no longer log in.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  await db.whitelistedUser.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
