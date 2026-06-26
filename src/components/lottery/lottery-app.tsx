'use client'

import { useCallback, useEffect, useState } from 'react'
import { Clock, ChevronRight, Sparkles } from 'lucide-react'
import { RotatingDisplay } from './rotating-display'
import { SiteHeader } from './site-header'
import { SiteFooter } from './site-footer'
import { UserPanel } from './user-panel'
import { AdminLoginDialog } from './admin-login-dialog'
import { AdminPanel } from './admin-panel'
import { cn } from '@/lib/utils'
import { authFetch, adminToken } from '@/lib/client-auth'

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

export function LotteryApp() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loadingDraws, setLoadingDraws] = useState(true)

  const [userSession, setUserSession] = useState<UserSessionData | null>(null)
  const [adminLoggedIn, setAdminLoggedIn] = useState(false)
  const [adminDialogOpen, setAdminDialogOpen] = useState(false)
  const [showAdminPanel, setShowAdminPanel] = useState(false)

  const loadDraws = useCallback(async () => {
    try {
      const res = await fetch('/api/lottery/draws')
      const data = await res.json()
      const list: Draw[] = data.draws ?? []
      setDraws(list)
      setSelectedId((prev) => prev ?? list[0]?.id ?? null)
    } catch {
      // ignore
    } finally {
      setLoadingDraws(false)
    }
  }, [])

  const loadUserSession = useCallback(async () => {
    try {
      const res = await authFetch('/api/user/session')
      const data = await res.json()
      if (data.loggedIn) {
        setUserSession({
          phone: data.user.phone,
          name: data.user.name,
          booking: data.booking,
        })
      } else {
        setUserSession(null)
      }
    } catch {
      setUserSession(null)
    }
  }, [])

  const checkAdmin = useCallback(async () => {
    try {
      const res = await authFetch('/api/admin/session')
      const data = await res.json()
      setAdminLoggedIn(!!data.loggedIn)
      // If there's no admin token locally, we can't be logged in for API calls
      // even if a cookie exists (cookie won't be sent in cross-origin preview).
      if (!data.loggedIn) {
        adminToken.clear()
      }
    } catch {
      setAdminLoggedIn(false)
    }
  }, [])

  // Check admin session once on mount.
  useEffect(() => {
    checkAdmin()
  }, [checkAdmin])

  // Load public data on mount, and refresh it whenever we leave the admin
  // panel so changes made by the admin (lottery numbers, whitelist) are
  // reflected immediately on the public site.
  useEffect(() => {
    if (!showAdminPanel) {
      loadDraws()
      loadUserSession()
    }
  }, [showAdminPanel, loadDraws, loadUserSession])

  const selectedDraw = draws.find((d) => d.id === selectedId) ?? draws[0] ?? null

  function handleAdminSuccess() {
    setAdminLoggedIn(true)
    setShowAdminPanel(true)
  }

  function handleExitAdmin() {
    setShowAdminPanel(false)
  }

  function handleAdminLogout() {
    setAdminLoggedIn(false)
    setShowAdminPanel(false)
  }

  // When admin panel is open, render it full-screen (above the public site).
  if (showAdminPanel && adminLoggedIn) {
    return <AdminPanel onLogout={handleAdminLogout} />
  }

  return (
    <div className="flex min-h-screen flex-col bg-amber-50">
      <SiteHeader
        onAdminClick={() => setAdminDialogOpen(true)}
        adminLoggedIn={adminLoggedIn}
        onExitAdmin={handleExitAdmin}
      />

      <AdminLoginDialog
        open={adminDialogOpen}
        onOpenChange={setAdminDialogOpen}
        onSuccess={handleAdminSuccess}
      />

      <main className="flex-1">
        {/* Hero / result board */}
        <section className="border-b border-[#d4af37]/30 bg-gradient-to-b from-amber-100/70 to-amber-50">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            <div className="mb-5 flex items-center gap-2 text-[#5e0b0b]">
              <Sparkles className="h-5 w-5 text-[#d4af37]" />
              <h2 className="text-sm font-extrabold uppercase tracking-widest sm:text-base">
                Today&apos;s Official Lottery Results
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
              {/* Rotating display + draw selector */}
              <div className="space-y-4">
                {loadingDraws || !selectedDraw ? (
                  <div className="flex h-72 items-center justify-center rounded-2xl border-2 border-dashed border-[#d4af37]/50 bg-white/60">
                    <div className="text-sm font-semibold text-[#7a1212]">
                      Loading results...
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
                  />
                )}

                {/* Draw selector */}
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5e0b0b]">
                    <Clock className="h-3.5 w-3.5" /> Select a Draw
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {draws.map((d) => {
                      const active = d.id === selectedDraw?.id
                      return (
                        <button
                          key={d.id}
                          onClick={() => setSelectedId(d.id)}
                          className={cn(
                            'group flex items-center justify-between rounded-lg border-2 p-3 text-left transition',
                            active
                              ? 'border-[#7a1212] bg-[#7a1212] text-amber-50 shadow-md'
                              : 'border-[#d4af37]/50 bg-white text-[#5e0b0b] hover:border-[#7a1212]/60 hover:bg-amber-50',
                          )}
                        >
                          <div>
                            <div className="text-sm font-bold">{d.name}</div>
                            <div
                              className={cn(
                                'text-[11px]',
                                active ? 'text-amber-200' : 'text-muted-foreground',
                              )}
                            >
                              {d.time}
                            </div>
                          </div>
                          <ChevronRight
                            className={cn(
                              'h-4 w-4 transition',
                              active
                                ? 'text-amber-300'
                                : 'text-[#d4af37] group-hover:translate-x-0.5',
                            )}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* User login / booking confirmed */}
              <div>
                <UserPanel
                  draws={draws}
                  selectedDrawId={selectedDraw?.id ?? null}
                  session={userSession}
                  onLoggedIn={(s) => setUserSession(s)}
                  onLoggedOut={() => setUserSession(null)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Results summary table */}
        <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#5e0b0b]">
              All Draws — Result Summary
            </h3>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#d4af37]/40 bg-white shadow-sm">
            <table className="w-full min-w-[34rem] text-sm">
              <thead className="bg-[#5e0b0b] text-amber-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Draw</th>
                  <th className="px-4 py-3 text-left font-semibold">Time</th>
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Result No.
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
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
                      )}
                      onClick={() => {
                        setSelectedId(d.id)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      <td className="px-4 py-3 font-semibold text-[#5e0b0b]">
                        {d.name}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {d.time}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {d.drawDate}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-[#7a1212]">
                        {d.series}-{d.number}
                      </td>
                      <td className="px-4 py-3">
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

          {/* Info cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#d4af37]/40 bg-white p-5 shadow-sm">
              <div className="text-2xl font-black text-[#7a1212]">₹1 Crore</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                1st Prize
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                The top prize for every Dear series draw is ₹1 Crore, drawn
                daily under Government of Nagaland regulation.
              </p>
            </div>
            <div className="rounded-xl border border-[#d4af37]/40 bg-white p-5 shadow-sm">
              <div className="text-2xl font-black text-[#7a1212]">3 Draws</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Daily Draws
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Dear Morning (1 PM), Dear Day (6 PM) and Dear Evening (8 PM) —
                three chances to win every single day.
              </p>
            </div>
            <div className="rounded-xl border border-[#d4af37]/40 bg-white p-5 shadow-sm">
              <div className="text-2xl font-black text-[#7a1212]">100%</div>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Legal &amp; Regulated
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Conducted under the Nagaland State Lotteries Act. Results are
                published officially right here after every draw.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
