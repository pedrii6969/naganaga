'use client'

import { useState } from 'react'
import Image from 'next/image'
import {
  Phone,
  User,
  Loader2,
  Lock,
  Trophy,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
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

interface LoginScreenProps {
  draws: Draw[]
  onLoggedIn: (session: UserSessionData) => void
}

export function LoginScreen({ draws, onLoggedIn }: LoginScreenProps) {
  const { toast } = useToast()
  const [phone, setPhone] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)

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
        body: JSON.stringify({ phone, name }),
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
      if (data.token) userToken.set(data.token)
      const sres = await authFetch('/api/user/session')
      const sdata = await sres.json()
      onLoggedIn({
        phone: sdata.user.phone,
        name: sdata.user.name,
        booking: sdata.booking,
      })
      toast({
        title: 'Booking Confirmed!',
        description: `Welcome, ${sdata.user.name}. Your booking is confirmed.`,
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

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden">
        {/* background */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#5e0b0b] via-[#7a1212] to-[#3d0606]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, rgba(212,175,55,0.4) 0, transparent 40%), radial-gradient(circle at 80% 70%, rgba(212,175,55,0.3) 0, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            {/* Left: hero copy + features */}
            <div className="text-amber-50">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/50 bg-[#d4af37]/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Sparkles className="h-3.5 w-3.5" /> Official Portal
              </div>
              <h1 className="text-3xl font-black uppercase leading-tight tracking-wide text-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)] sm:text-5xl">
                Nagaland State Lottery
              </h1>
              <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-amber-100/80 sm:text-base">
                Government of Nagaland · Legal &amp; Regulated Draws
              </p>
              <p className="mt-4 max-w-md text-sm text-amber-100/80 sm:text-base">
                Login with your registered phone number &amp; name to confirm
                your booking and watch the live rotating result board for every
                Dear series draw.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FeatureCard
                  icon={<Trophy className="h-5 w-5" />}
                  title="₹1 Crore"
                  subtitle="1st Prize"
                />
                <FeatureCard
                  icon={<CalendarClock className="h-5 w-5" />}
                  title={`${draws.length || 3} Draws`}
                  subtitle="Daily"
                />
                <FeatureCard
                  icon={<ShieldCheck className="h-5 w-5" />}
                  title="100%"
                  subtitle="Regulated"
                />
              </div>

              {/* Draw schedule teaser */}
              <div className="mt-6 rounded-xl border border-[#d4af37]/30 bg-black/20 p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <CalendarClock className="h-3.5 w-3.5" /> Today&apos;s Draw
                  Schedule
                </div>
                <div className="flex flex-wrap gap-2">
                  {draws.slice(0, 6).map((d) => (
                    <span
                      key={d.id}
                      className="inline-flex items-center gap-1 rounded-md bg-[#d4af37]/15 px-2.5 py-1 text-xs font-semibold text-amber-100"
                    >
                      <span className="text-amber-300">{d.time}</span>
                      <span className="text-amber-100/60">·</span>
                      {d.name}
                    </span>
                  ))}
                  {draws.length === 0 && (
                    <span className="text-xs text-amber-100/60">
                      Loading schedule...
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: login card */}
            <div className="relative">
              <div className="rounded-2xl border-2 border-[#d4af37]/60 bg-white p-6 shadow-2xl sm:p-8">
                <div className="mb-5 flex items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#d4af37] bg-amber-50">
                    <Image
                      src="/lottery-emblem.png"
                      alt="Nagaland State Lottery emblem"
                      fill
                      className="object-cover"
                      priority
                    />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-[#5e0b0b] sm:text-xl">
                      Customer Login
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Confirm your booking for today&apos;s draw
                    </p>
                  </div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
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
                        className="h-11 pl-9 text-base"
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
                        className="h-11 pl-9 text-base"
                        autoComplete="name"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full bg-[#7a1212] text-base font-bold text-amber-50 hover:bg-[#5e0b0b]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />{' '}
                        Confirming...
                      </>
                    ) : (
                      <>
                        <ChevronRight className="h-5 w-5" /> Login &amp; Confirm
                        Booking
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7a1212]" />
                  <span>
                    Only phone numbers &amp; names registered by the lottery
                    office can log in. After login you&apos;ll see the live
                    rotating result board, your booking ticket and the full prize
                    structure.
                  </span>
                </div>
              </div>

              {/* floating ticket accent */}
              <div className="pointer-events-none absolute -bottom-4 -right-3 hidden rotate-6 rounded-lg border border-[#d4af37]/50 bg-[#7a1212] px-3 py-2 text-amber-300 shadow-xl sm:block">
                <div className="text-[10px] uppercase tracking-widest">
                  Live Result
                </div>
                <div className="font-mono text-sm font-bold">85R-45678</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works strip */}
      <section className="border-t border-[#d4af37]/30 bg-amber-50">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <h3 className="mb-5 text-center text-sm font-extrabold uppercase tracking-widest text-[#5e0b0b]">
            How It Works
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StepCard
              step="1"
              title="Register with Office"
              desc="Visit the lottery office to register your phone number & name. The admin adds you to the login whitelist."
            />
            <StepCard
              step="2"
              title="Login & Confirm Booking"
              desc="Enter your registered phone & name here. Your booking is confirmed instantly with a unique ticket ID."
            />
            <StepCard
              step="3"
              title="Watch Live Rotating Results"
              desc="After login, watch the spinning reels reveal today's winning numbers for every Dear series draw."
            />
          </div>
        </div>
      </section>
    </main>
  )
}

function FeatureCard({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
}) {
  return (
    <div className="rounded-xl border border-[#d4af37]/30 bg-black/20 p-3 text-amber-50">
      <div className="mb-1 text-amber-300">{icon}</div>
      <div className="text-lg font-black leading-none">{title}</div>
      <div className="text-[11px] font-semibold uppercase tracking-wide text-amber-100/70">
        {subtitle}
      </div>
    </div>
  )
}

function StepCard({
  step,
  title,
  desc,
}: {
  step: string
  title: string
  desc: string
}) {
  return (
    <div className="relative rounded-xl border border-[#d4af37]/40 bg-white p-5 shadow-sm">
      <div className="absolute -top-3 left-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#7a1212] text-sm font-black text-amber-300 shadow-md">
        {step}
      </div>
      <h4 className="mt-2 text-sm font-bold text-[#5e0b0b]">{title}</h4>
      <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
    </div>
  )
}
