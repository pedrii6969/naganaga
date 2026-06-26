import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ensureSeededDraws } from '@/lib/seed'

// Public endpoint: returns the active lottery draws shown on the home page.
// Auto-seeds the default Nagaland draws on first request so the page is never
// empty.
export async function GET() {
  try {
    await ensureSeededDraws()
    const draws = await db.lotteryDraw.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    })
    return NextResponse.json({ draws })
  } catch (e) {
    console.error('Failed to load draws', e)
    return NextResponse.json(
      { error: 'Failed to load lottery draws' },
      { status: 500 },
    )
  }
}
