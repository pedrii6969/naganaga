'use client'

import { useState } from 'react'
import { Phone, User, Ticket, CheckCircle2, LogOut, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { authFetch, userToken } from '@/lib/client-auth'

interface Draw {
  id: string
  name: string
  time: string
  series: string
  number: string
  drawDate: string
  prize: string
  status: string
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

interface UserPanelProps {
  draws: Draw[]
  selectedDrawId: string | null
  session: UserSessionData | null
  onLoggedIn: (session: UserSessionData) => void
  onLoggedOut: () => void
}

export function UserPanel({
  draws,
  selectedDrawId,
  session,
  onLoggedIn,
  onLoggedOut,
}: UserPanelProps) {
  const { toast } = useToast()
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!phone.trim() || !name.trim()) {
      toast({
        title: 'Missing details',
        description: 'Please enter both your phone number and name.',
        variant: 'destructive',
      })
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          name,
          drawId: selectedDrawId,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast({
          title: 'Login failed',
          description:
            data?.error ||
            'Your details could not be verified. Please contact the lottery office.',
          variant: 'destructive',
        })
        setLoading(false)
        return
      }
      // Persist the user token so subsequent session fetches work inside the
      // cross-origin preview iframe (cookies alone are not sent there).
      if (data.token) {
        userToken.set(data.token)
      }
      // fetch full session (with booking details)
      const sres = await authFetch('/api/user/session')
      const sdata = await sres.json()
      onLoggedIn({
        phone: sdata.user.phone,
        name: sdata.user.name,
        booking: sdata.booking,
      })
      toast({
        title: 'Booking Confirmed!',
        description: `Your booking is confirmed, ${sdata.user.name}.`,
      })
      setPhone('')
      setName('')
    } catch {
      toast({
        title: 'Something went wrong',
        description: 'Please try again in a moment.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await fetch('/api/user/logout', { method: 'POST' })
      userToken.clear()
      onLoggedOut()
      toast({ title: 'Logged out', description: 'See you at the next draw.' })
    } finally {
      setLoggingOut(false)
    }
  }

  if (session) {
    const b = session.booking
    return (
      <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-50 p-5 shadow-sm">
        <div className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
          <h3 className="text-lg font-bold">Your Booking is Confirmed</h3>
        </div>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
            <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <User className="h-4 w-4 text-emerald-600" /> Name
            </span>
            <span className="text-sm font-bold text-foreground">
              {session.name}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white p-3 shadow-sm">
            <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Phone className="h-4 w-4 text-emerald-600" /> Phone No.
            </span>
            <span className="text-sm font-bold text-foreground">
              {session.phone}
            </span>
          </div>
          {b && (
            <div className="rounded-lg border border-emerald-200 bg-white p-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                <Ticket className="h-4 w-4" /> Booking Ticket
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                <div>
                  <div className="text-[11px] text-muted-foreground">Draw</div>
                  <div className="font-semibold">{b.drawName ?? '-'}</div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">Time</div>
                  <div className="font-semibold">{b.drawTime ?? '-'}</div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">
                    Result Number
                  </div>
                  <div className="font-mono font-bold text-emerald-700">
                    {b.series ? `${b.series}-` : ''}
                    {b.number ?? '-'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">
                    Booking ID
                  </div>
                  <div className="truncate font-mono text-xs">{b.id}</div>
                </div>
              </div>
            </div>
          )}
          <Button
            onClick={handleLogout}
            disabled={loggingOut}
            variant="outline"
            className="w-full"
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
    )
  }

  return (
    <form
      onSubmit={handleLogin}
      className="rounded-xl border border-[#d4af37]/50 bg-white p-5 shadow-sm"
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#5e0b0b]">Book Your Lottery</h3>
        <p className="text-xs text-muted-foreground">
          Login with your registered phone number and name to confirm your
          booking for the selected draw.
        </p>
      </div>
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-sm font-semibold">
            Phone Number
          </Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="phone"
              inputMode="tel"
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-9"
              autoComplete="tel"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-sm font-semibold">
            Full Name
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="name"
              placeholder="Enter your registered name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="pl-9"
              autoComplete="name"
            />
          </div>
        </div>
        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-[#7a1212] text-amber-50 hover:bg-[#5e0b0b]"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Confirming...
            </>
          ) : (
            'Login & Confirm Booking'
          )}
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          Only numbers registered by the lottery office can log in.
        </p>
      </div>
    </form>
  )
}
