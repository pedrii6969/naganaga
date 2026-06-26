'use client'

import { useMemo, useState } from 'react'
import {
  Phone,
  User,
  Ticket,
  CheckCircle2,
  LogOut,
  Loader2,
  Clock,
  ChevronRight,
  RotateCw,
  Trophy,
  CalendarDays,
  Info,
  BadgeCheck,
  Hash,
  Sparkles,
  Wallet,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { RotatingDisplay } from './rotating-display'

interface Draw {
  id: string
  name: string
  time: string
  series: string
  number: string
  drawDate: string
  prize: string
  status: string
  order: number
  active: boolean
}

interface UserSessionData {
  phone: string
  name: string
  booking: {
    id: string
    createdAt: string
    drawName: string | null
    drawTime: string | null
    series: string | null
    number: string | null
    drawDate: string | null
  } | null
}

interface CustomerDashboardProps {
  draws: Draw[]
  loadingDraws: boolean
  session: UserSessionData
  onLoggedOut: () => void
}

// Static prize structure for the Dear series (1 Crore top prize). Shown inside
// the dashboard so customers understand the full prize breakdown.
const PRIZE_STRUCTURE = [
  { rank: '1st Prize', amount: '₹1,00,00,000', winners: '1', note: 'Dear 1 Crore' },
  { rank: 'Consolation', amount: '₹8,000', winners: '1', note: 'Same series number' },
  { rank: '2nd Prize', amount: '₹9,000', winners: '1', note: 'Per series' },
  { rank: '3rd Prize', amount: '₹500', winners: '1', note: 'Per series' },
  { rank: '4th Prize', amount: '₹250', winners: '1', note: 'Per series' },
  { rank: '5th Prize', amount: '₹120', winners: '1', note: 'Per series' },
]

const CLAIM_STEPS = [
  {
    title: 'Sign the back of your ticket',
    desc: 'Write your name, address and signature on the reverse of the winning ticket.',
  },
  {
    title: 'Submit within 30 days',
    desc: 'Claims must reach the Nagaland State Lotteries office within 30 days of the result declaration.',
  },
  {
    title: 'Carry valid ID proof',
    desc: 'Bring a government-issued photo ID (Aadhaar / Voter ID / PAN) and your registered phone number.',
  },
  {
    title: 'Prize above ₹10,000',
    desc: 'Tax deducted at source (TDS) as applicable. Processed via the Directorate of Lotteries, Nagaland.',
  },
]

export function CustomerDashboard({
  draws,
  loadingDraws,
  session,
  onLoggedOut,
}: CustomerDashboardProps) {
  const { toast } = useToast()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [spinNonce, setSpinNonce] = useState(0)
  const [loggingOut, setLoggingOut] = useState(false)

  const selectedDraw =
    draws.find((d) => d.id === selectedId) ?? draws[0] ?? null

  const booking = session.booking

  // Has the customer's booked draw matched any current result number?
  const winMatch = useMemo(() => {
    if (!booking?.number) return null
    return (
      draws.find(
        (d) =>
          d.series?.toUpperCase() === (booking.series ?? '').toUpperCase() &&
          d.number === booking.number,
      ) ?? null
    )
  }, [booking, draws])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await fetch('/api/user/logout', { method: 'POST' })
      onLoggedOut()
      toast({ title: 'Logged out', description: 'See you at the next draw.' })
    } finally {
      setLoggingOut(false)
    }
  }

  function handleSpinAgain() {
    setSpinNonce((n) => n + 1)
  }

  return (
    <main className="flex-1 bg-amber-50">
      {/* ===== Welcome / booking confirmed banner ===== */}
      <section className="border-b border-[#d4af37]/40 bg-gradient-to-r from-[#5e0b0b] via-[#7a1212] to-[#5e0b0b] text-amber-50">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#d4af37] bg-[#d4af37]/15 text-amber-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                    Booking Confirmed
                  </span>
                  {winMatch && (
                    <Badge className="bg-emerald-500 text-white hover:bg-emerald-500">
                      <Sparkles className="mr-1 h-3 w-3" /> Winner
                    </Badge>
                  )}
                </div>
                <h2 className="text-xl font-black sm:text-2xl">
                  Welcome, {session.name}
                </h2>
                <p className="text-xs text-amber-100/80">
                  Phone: {session.phone}
                  {booking?.createdAt && (
                    <>
                      {' '}
                      · Booked on{' '}
                      {new Date(booking.createdAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </>
                  )}
                </p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              disabled={loggingOut}
              variant="outline"
              className="border-amber-300/50 bg-amber-300/10 text-amber-100 hover:bg-amber-300/20 hover:text-amber-50"
            >
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              Logout
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* ===== LEFT: rotating game + draw selector ===== */}
          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5e0b0b]">
                  <Sparkles className="h-3.5 w-3.5 text-[#d4af37]" /> Live
                  Rotating Result Board
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSpinAgain}
                  className="border-[#d4af37]/60 text-[#7a1212] hover:bg-amber-100"
                >
                  <RotateCw className="h-3.5 w-3.5" /> Spin Again
                </Button>
              </div>

              {loadingDraws || !selectedDraw ? (
                <div className="flex h-72 items-center justify-center rounded-2xl border-2 border-dashed border-[#d4af37]/50 bg-white/60">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#7a1212]">
                    <Loader2 className="h-5 w-5 animate-spin" /> Loading
                    results...
                  </div>
                </div>
              ) : (
                <RotatingDisplay
                  series={selectedDraw.series}
                  number={selectedDraw.number}
                  drawName={selectedDraw.name}
                  drawTime={selectedDraw.time}
                  drawDate={selectedDraw.drawDate}
                  prize={selectedDraw.prize}
                  status={selectedDraw.status}
                  spinNonce={spinNonce}
                />
              )}
            </div>

            {/* Draw selector */}
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5e0b0b]">
                <Clock className="h-3.5 w-3.5" /> Select a Draw to View Result
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {draws.map((d) => {
                  const active = d.id === selectedDraw?.id
                  return (
                    <button
                      key={d.id}
                      onClick={() => setSelectedId(d.id)}
                      className={cn(
                        'group flex flex-col items-start rounded-lg border-2 p-3 text-left transition',
                        active
                          ? 'border-[#7a1212] bg-[#7a1212] text-amber-50 shadow-md'
                          : 'border-[#d4af37]/50 bg-white text-[#5e0b0b] hover:border-[#7a1212]/60 hover:bg-amber-50',
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="text-sm font-bold">{d.name}</span>
                        <ChevronRight
                          className={cn(
                            'h-3.5 w-3.5 transition',
                            active
                              ? 'text-amber-300'
                              : 'text-[#d4af37] group-hover:translate-x-0.5',
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          'text-[11px]',
                          active ? 'text-amber-200' : 'text-muted-foreground',
                        )}
                      >
                        {d.time}
                      </span>
                      <span
                        className={cn(
                          'mt-1 font-mono text-[11px] font-bold',
                          active ? 'text-amber-300' : 'text-[#7a1212]',
                        )}
                      >
                        {d.series}-{d.number}
                      </span>
                    </button>
                  )
                })}
                {draws.length === 0 && !loadingDraws && (
                  <div className="col-span-full rounded-lg border border-dashed border-[#d4af37]/50 bg-white/60 p-4 text-center text-sm text-muted-foreground">
                    No draws available right now.
                  </div>
                )}
              </div>
            </div>

            {/* Prize structure */}
            <Card className="border-[#d4af37]/40">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#d4af37]" />
                  <CardTitle className="text-base text-[#5e0b0b]">
                    Prize Structure — Dear Series
                  </CardTitle>
                </div>
                <CardDescription className="text-xs">
                  Complete prize breakdown for every Dear series draw.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[30rem] text-sm">
                    <thead className="bg-[#5e0b0b]/95 text-amber-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Rank
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Prize Amount
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Winners
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Note
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {PRIZE_STRUCTURE.map((p, i) => (
                        <tr
                          key={p.rank}
                          className={cn(
                            'border-t border-amber-100',
                            i === 0 ? 'bg-amber-100/70' : 'bg-white',
                          )}
                        >
                          <td className="px-4 py-2.5 font-bold text-[#5e0b0b]">
                            {p.rank}
                          </td>
                          <td className="px-4 py-2.5 font-mono font-bold text-[#7a1212]">
                            {p.amount}
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground">
                            {p.winners}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-muted-foreground">
                            {p.note}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Today's results table */}
            <Card className="border-[#d4af37]/40">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-[#d4af37]" />
                  <CardTitle className="text-base text-[#5e0b0b]">
                    All Draws — Result Summary
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[34rem] text-sm">
                    <thead className="bg-[#5e0b0b]/95 text-amber-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Draw
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Time
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Date
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Result No.
                        </th>
                        <th className="px-4 py-2.5 text-left font-semibold">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {draws.length === 0 && !loadingDraws ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-6 text-center text-muted-foreground"
                          >
                            No draws available.
                          </td>
                        </tr>
                      ) : (
                        draws.map((d, i) => (
                          <tr
                            key={d.id}
                            className={cn(
                              'cursor-pointer border-t border-amber-100 transition hover:bg-amber-50',
                              i % 2 === 0 ? 'bg-white' : 'bg-amber-50/40',
                              d.id === selectedDraw?.id && 'ring-1 ring-[#d4af37]',
                            )}
                            onClick={() => {
                              setSelectedId(d.id)
                              window.scrollTo({ top: 0, behavior: 'smooth' })
                            }}
                          >
                            <td className="px-4 py-2.5 font-semibold text-[#5e0b0b]">
                              {d.name}
                            </td>
                            <td className="px-4 py-2.5 text-muted-foreground">
                              {d.time}
                            </td>
                            <td className="px-4 py-2.5 text-muted-foreground">
                              {d.drawDate}
                            </td>
                            <td className="px-4 py-2.5 font-mono font-bold text-[#7a1212]">
                              {d.series}-{d.number}
                            </td>
                            <td className="px-4 py-2.5">
                              <span
                                className={cn(
                                  'inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                                  d.status === 'Result Declared'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-700',
                                )}
                              >
                                {d.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ===== RIGHT: profile + booking ticket + claim ===== */}
          <div className="space-y-5">
            {/* Profile card */}
            <Card className="border-[#d4af37]/40">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-[#d4af37]" />
                  <CardTitle className="text-base text-[#5e0b0b]">
                    Your Profile
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <ProfileRow
                  icon={<User className="h-4 w-4" />}
                  label="Name"
                  value={session.name}
                />
                <ProfileRow
                  icon={<Phone className="h-4 w-4" />}
                  label="Phone No."
                  value={session.phone}
                />
                <ProfileRow
                  icon={<BadgeCheck className="h-4 w-4" />}
                  label="Status"
                  value="Verified Customer"
                  valueClass="text-emerald-600 font-bold"
                />
                <ProfileRow
                  icon={<CalendarDays className="h-4 w-4" />}
                  label="Member Since"
                  value={
                    booking?.createdAt
                      ? new Date(booking.createdAt).toLocaleDateString()
                      : 'Today'
                  }
                />
              </CardContent>
            </Card>

            {/* Booking ticket card */}
            <Card
              className={cn(
                'border-2',
                winMatch
                  ? 'border-emerald-500/60 bg-emerald-50'
                  : 'border-[#d4af37]/60',
              )}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-[#7a1212]" />
                    <CardTitle className="text-base text-[#5e0b0b]">
                      Your Booking Ticket
                    </CardTitle>
                  </div>
                  {winMatch ? (
                    <Badge className="bg-emerald-500 text-white hover:bg-emerald-500">
                      <Trophy className="mr-1 h-3 w-3" /> WIN
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-[#d4af37]/60 text-[#7a1212]"
                    >
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Confirmed
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {booking ? (
                  <>
                    <div className="rounded-lg border border-dashed border-[#d4af37]/60 bg-white p-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Hash className="h-3.5 w-3.5" /> Booking ID
                        </span>
                        <span className="truncate font-mono font-bold text-[#5e0b0b]">
                          {booking.id}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <TicketField
                        label="Draw"
                        value={booking.drawName ?? '-'}
                      />
                      <TicketField
                        label="Draw Time"
                        value={booking.drawTime ?? '-'}
                      />
                      <TicketField
                        label="Draw Date"
                        value={booking.drawDate ?? '-'}
                      />
                      <TicketField
                        label="Status"
                        value="Confirmed"
                        highlight="emerald"
                      />
                    </div>
                    <div className="rounded-lg bg-[#5e0b0b] p-3 text-center text-amber-50">
                      <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-300">
                        Your Result Number
                      </div>
                      <div className="font-mono text-2xl font-black tracking-wider text-amber-300">
                        {booking.series ? `${booking.series}-` : ''}
                        {booking.number ?? '-'}
                      </div>
                      {winMatch ? (
                        <div className="mt-1 text-xs font-bold text-emerald-300">
                          🎉 Congratulations! Your number matched the{' '}
                          {winMatch.name} result.
                        </div>
                      ) : (
                        <div className="mt-1 text-[11px] text-amber-100/70">
                          Compare with the live rotating board above.
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="rounded-lg border border-dashed border-[#d4af37]/50 bg-white p-4 text-center text-sm text-muted-foreground">
                    No booking ticket on record.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* How to claim */}
            <Card className="border-[#d4af37]/40">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-[#d4af37]" />
                  <CardTitle className="text-base text-[#5e0b0b]">
                    How to Claim Your Prize
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {CLAIM_STEPS.map((s, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7a1212] text-[11px] font-black text-amber-300">
                      {i + 1}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[#5e0b0b]">
                        {s.title}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {s.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Trust note */}
            <div className="flex items-start gap-2 rounded-xl border border-[#d4af37]/40 bg-white p-4 shadow-sm">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#7a1212]" />
              <div>
                <div className="text-sm font-bold text-[#5e0b0b]">
                  Government Regulated
                </div>
                <p className="text-xs text-muted-foreground">
                  Conducted under the Nagaland State Lotteries Act. Results are
                  published officially right here after every draw.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="text-xs">
                Play responsibly. For ages 18+ only. Lottery results shown here
                are for informational purposes — the official gazette result is
                final.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function ProfileRow({
  icon,
  label,
  value,
  valueClass,
}: {
  icon: React.ReactNode
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-amber-50/60 p-2.5">
      <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <span className="text-[#7a1212]">{icon}</span> {label}
      </span>
      <span className={cn('text-sm font-bold text-foreground', valueClass)}>
        {value}
      </span>
    </div>
  )
}

function TicketField({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: 'emerald'
}) {
  return (
    <div className="rounded-lg border border-[#d4af37]/40 bg-white p-2.5">
      <div className="text-[11px] font-medium text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          'text-sm font-bold',
          highlight === 'emerald' ? 'text-emerald-600' : 'text-[#5e0b0b]',
        )}
      >
        {value}
      </div>
    </div>
  )
}
