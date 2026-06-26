import { db } from '@/lib/db'

// Default Nagaland-style daily draws. These are created once (only if the DB has
// no draws yet) so the home page has content out of the box. The admin can then
// edit every field from the panel and the changes persist forever.
const DEFAULT_DRAWS = [
  {
    name: 'Dear Morning',
    time: '1:00 PM',
    series: '85R',
    number: '45678',
    prize: 'Dear 1 Crore',
    status: 'Result Declared',
    order: 1,
  },
  {
    name: 'Dear Day',
    time: '6:00 PM',
    series: '72B',
    number: '19384',
    prize: 'Dear 1 Crore',
    status: 'Result Declared',
    order: 2,
  },
  {
    name: 'Dear Evening',
    time: '8:00 PM',
    series: '63A',
    number: '82047',
    prize: 'Dear 1 Crore',
    status: 'Result Declared',
    order: 3,
  },
]

export async function ensureSeededDraws() {
  const count = await db.lotteryDraw.count()
  if (count > 0) return
  const today = new Date().toISOString().slice(0, 10)
  await db.lotteryDraw.createMany({
    data: DEFAULT_DRAWS.map((d) => ({ ...d, drawDate: today })),
  })
}
