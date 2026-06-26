'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Loader2,
  Trash2,
  UserPlus,
  Save,
  Plus,
  Phone,
  CalendarClock,
  Ticket,
  LogOut,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { authFetch, adminToken } from '@/lib/client-auth'

interface WhitelistUser {
  id: string
  phone: string
  name: string
  createdAt: string
  _count?: { bookings: number }
}

interface Draw {
  id: string
  name: string
  time: string
  series: string
  number: string
  drawDate: string
  status: string
  prize: string
  order: number
  active: boolean
  updatedAt: string
}

interface Booking {
  id: string
  phone: string
  name: string
  createdAt: string
  drawName: string | null
  series: string | null
  number: string | null
}

interface AdminPanelProps {
  onLogout: () => void
}

export function AdminPanel({ onLogout }: AdminPanelProps) {
  const { toast } = useToast()
  const [tab, setTab] = useState('whitelist')

  // whitelist state
  const [wlUsers, setWlUsers] = useState<WhitelistUser[]>([])
  const [wlLoading, setWlLoading] = useState(false)
  const [newPhone, setNewPhone] = useState('')
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)

  // draws state
  const [draws, setDraws] = useState<Draw[]>([])
  const [drawsLoading, setDrawsLoading] = useState(false)
  const [draftDraws, setDraftDraws] = useState<Record<string, Draw>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [creatingDraw, setCreatingDraw] = useState(false)
  const [newDraw, setNewDraw] = useState({
    name: '',
    time: '',
    series: '',
    number: '',
    prize: 'Dear 1 Crore',
    status: 'Result Declared',
  })

  // bookings state
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(false)

  const loadWhitelist = useCallback(async () => {
    setWlLoading(true)
    try {
      const res = await authFetch('/api/admin/whitelist')
      const data = await res.json()
      setWlUsers(data.users ?? [])
    } catch {
      toast({
        title: 'Failed to load whitelist',
        variant: 'destructive',
      })
    } finally {
      setWlLoading(false)
    }
  }, [toast])

  const loadDraws = useCallback(async () => {
    setDrawsLoading(true)
    try {
      const res = await authFetch('/api/admin/draws')
      const data = await res.json()
      const list: Draw[] = data.draws ?? []
      setDraws(list)
      const draft: Record<string, Draw> = {}
      list.forEach((d) => (draft[d.id] = { ...d }))
      setDraftDraws(draft)
    } catch {
      toast({ title: 'Failed to load draws', variant: 'destructive' })
    } finally {
      setDrawsLoading(false)
    }
  }, [toast])

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true)
    try {
      const res = await authFetch('/api/admin/bookings')
      const data = await res.json()
      setBookings(data.bookings ?? [])
    } catch {
      toast({ title: 'Failed to load bookings', variant: 'destructive' })
    } finally {
      setBookingsLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadWhitelist()
    loadDraws()
  }, [loadWhitelist, loadDraws])

  useEffect(() => {
    if (tab === 'bookings') loadBookings()
  }, [tab, loadBookings])

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault()
    if (!newPhone.trim() || !newName.trim()) {
      toast({
        title: 'Missing details',
        description: 'Phone and name are required.',
        variant: 'destructive',
      })
      return
    }
    setAdding(true)
    try {
      const res = await authFetch('/api/admin/whitelist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: newPhone, name: newName }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast({
          title: 'Could not add user',
          description: data?.error,
          variant: 'destructive',
        })
        setAdding(false)
        return
      }
      toast({
        title: 'User added',
        description: `${newName} (${newPhone}) can now log in.`,
      })
      setNewPhone('')
      setNewName('')
      loadWhitelist()
    } finally {
      setAdding(false)
    }
  }

  async function handleDeleteUser(id: string, name: string) {
    try {
      const res = await authFetch(`/api/admin/whitelist/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        toast({ title: 'Delete failed', variant: 'destructive' })
        return
      }
      toast({ title: 'User removed', description: `${name} can no longer log in.` })
      loadWhitelist()
    } catch {
      toast({ title: 'Delete failed', variant: 'destructive' })
    }
  }

  function updateDraft(id: string, field: keyof Draw, value: string | boolean) {
    setDraftDraws((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }))
  }

  async function handleSaveDraw(id: string) {
    const draft = draftDraws[id]
    if (!draft) return
    setSavingId(id)
    try {
      const res = await authFetch(`/api/admin/draws/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: draft.name,
          time: draft.time,
          series: draft.series,
          number: draft.number,
          drawDate: draft.drawDate,
          status: draft.status,
          prize: draft.prize,
          active: draft.active,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast({
          title: 'Save failed',
          description: data?.error,
          variant: 'destructive',
        })
        setSavingId(null)
        return
      }
      toast({
        title: 'Draw updated',
        description: `${draft.name} result saved. It is now live on the home page.`,
      })
      loadDraws()
    } finally {
      setSavingId(null)
    }
  }

  async function handleCreateDraw(e: React.FormEvent) {
    e.preventDefault()
    if (
      !newDraw.name.trim() ||
      !newDraw.time.trim() ||
      !newDraw.series.trim() ||
      !newDraw.number.trim()
    ) {
      toast({
        title: 'Missing fields',
        description: 'Name, time, series and number are required.',
        variant: 'destructive',
      })
      return
    }
    setCreatingDraw(true)
    try {
      const res = await authFetch('/api/admin/draws', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newDraw,
          order: draws.length + 1,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast({
          title: 'Could not create draw',
          description: data?.error,
          variant: 'destructive',
        })
        setCreatingDraw(false)
        return
      }
      toast({
        title: 'Draw created',
        description: `${newDraw.name} is now live.`,
      })
      setNewDraw({
        name: '',
        time: '',
        series: '',
        number: '',
        prize: 'Dear 1 Crore',
        status: 'Result Declared',
      })
      loadDraws()
    } finally {
      setCreatingDraw(false)
    }
  }

  async function handleDeleteDraw(id: string, name: string) {
    if (!confirm(`Delete the draw "${name}"? This cannot be undone.`)) return
    try {
      const res = await authFetch(`/api/admin/draws/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        toast({ title: 'Delete failed', variant: 'destructive' })
        return
      }
      toast({ title: 'Draw deleted', description: `${name} has been removed.` })
      loadDraws()
    } catch {
      toast({ title: 'Delete failed', variant: 'destructive' })
    }
  }

  async function handleAdminLogout() {
    await authFetch('/api/admin/logout', { method: 'POST' })
    adminToken.clear()
    onLogout()
  }

  return (
    <div className="min-h-screen bg-amber-50/40">
      <div className="border-b border-[#d4af37]/40 bg-gradient-to-r from-[#5e0b0b] to-[#7a1212] text-amber-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div>
            <h2 className="text-lg font-black uppercase tracking-wide text-amber-300 sm:text-xl">
              Admin Control Panel
            </h2>
            <p className="text-[11px] text-amber-100/70">
              Manage login whitelist &amp; lottery results. All changes are saved
              permanently.
            </p>
          </div>
          <Button
            onClick={handleAdminLogout}
            variant="outline"
            className="border-amber-300/50 bg-amber-300/10 text-amber-200 hover:bg-amber-300/20 hover:text-amber-100"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="whitelist">
              <UserPlus className="mr-1.5 h-4 w-4" /> Whitelist
            </TabsTrigger>
            <TabsTrigger value="draws">
              <Ticket className="mr-1.5 h-4 w-4" /> Lottery Draws
            </TabsTrigger>
            <TabsTrigger value="bookings">
              <CalendarClock className="mr-1.5 h-4 w-4" /> Bookings
            </TabsTrigger>
          </TabsList>

          {/* WHITELIST */}
          <TabsContent value="whitelist" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#5e0b0b]">
                  Add Login Access
                </CardTitle>
                <CardDescription>
                  Only the phone number + name added here can log in to the
                  public site. This list controls who can confirm a booking.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleAddUser}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Phone Number</Label>
                    <Input
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="9876543210"
                      inputMode="tel"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Full Name</Label>
                    <Input
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Pritam"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      type="submit"
                      disabled={adding}
                      className="bg-[#7a1212] text-amber-50 hover:bg-[#5e0b0b]"
                    >
                      {adding ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserPlus className="h-4 w-4" />
                      )}
                      Add
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-[#5e0b0b]">
                    Whitelisted Users ({wlUsers.length})
                  </CardTitle>
                  <CardDescription>
                    These users can log in &amp; confirm bookings.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadWhitelist}
                  disabled={wlLoading}
                >
                  <RefreshCw
                    className={cn('h-4 w-4', wlLoading && 'animate-spin')}
                  />
                </Button>
              </CardHeader>
              <CardContent>
                {wlLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#7a1212]" />
                  </div>
                ) : wlUsers.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No users yet. Add a phone + name above to allow login.
                  </p>
                ) : (
                  <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                    {wlUsers.map((u) => (
                      <div
                        key={u.id}
                        className="flex items-center justify-between rounded-lg border bg-white p-3 shadow-sm"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-foreground">
                            {u.name}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" /> {u.phone}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {u._count && u._count.bookings > 0 && (
                            <Badge variant="secondary">
                              {u._count.bookings} bookings
                            </Badge>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteUser(u.id, u.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* DRAWS */}
          <TabsContent value="draws" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-[#5e0b0b]">
                  Create New Draw
                </CardTitle>
                <CardDescription>
                  Add a new lottery draw slot (e.g. Dear Night 8:00 PM).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateDraw}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
                >
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Draw Name</Label>
                    <Input
                      value={newDraw.name}
                      onChange={(e) =>
                        setNewDraw((d) => ({ ...d, name: e.target.value }))
                      }
                      placeholder="Dear Night"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Time</Label>
                    <Input
                      value={newDraw.time}
                      onChange={(e) =>
                        setNewDraw((d) => ({ ...d, time: e.target.value }))
                      }
                      placeholder="8:00 PM"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Series</Label>
                    <Input
                      value={newDraw.series}
                      onChange={(e) =>
                        setNewDraw((d) => ({
                          ...d,
                          series: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="63A"
                      maxLength={4}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">
                      Number (5 digits)
                    </Label>
                    <Input
                      value={newDraw.number}
                      onChange={(e) =>
                        setNewDraw((d) => ({
                          ...d,
                          number: e.target.value.replace(/[^\d]/g, ''),
                        }))
                      }
                      placeholder="82047"
                      maxLength={5}
                      inputMode="numeric"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={creatingDraw}
                    className="bg-[#7a1212] text-amber-50 hover:bg-[#5e0b0b] sm:col-span-2 lg:col-span-4"
                  >
                    {creatingDraw ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    Create Draw
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-[#5e0b0b]">
                    Manage Lottery Results ({draws.length})
                  </CardTitle>
                  <CardDescription>
                    Edit the series &amp; winning number for each draw. Saved
                    changes appear instantly on the home page rotating display.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadDraws}
                  disabled={drawsLoading}
                >
                  <RefreshCw
                    className={cn('h-4 w-4', drawsLoading && 'animate-spin')}
                  />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {drawsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#7a1212]" />
                  </div>
                ) : draws.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No draws yet. Create one above.
                  </p>
                ) : (
                  draws.map((d) => {
                    const draft = draftDraws[d.id] ?? d
                    const dirty =
                      draft.name !== d.name ||
                      draft.time !== d.time ||
                      draft.series !== d.series ||
                      draft.number !== d.number ||
                      draft.drawDate !== d.drawDate ||
                      draft.status !== d.status ||
                      draft.prize !== d.prize ||
                      draft.active !== d.active
                    return (
                      <div
                        key={d.id}
                        className="rounded-lg border bg-white p-4 shadow-sm"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#5e0b0b]">
                              {d.name}
                            </span>
                            <Badge variant="outline">{d.time}</Badge>
                            {!d.active && (
                              <Badge variant="secondary">Hidden</Badge>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteDraw(d.id, d.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Draw Name
                            </Label>
                            <Input
                              value={draft.name}
                              onChange={(e) =>
                                updateDraft(d.id, 'name', e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Time
                            </Label>
                            <Input
                              value={draft.time}
                              onChange={(e) =>
                                updateDraft(d.id, 'time', e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Series
                            </Label>
                            <Input
                              value={draft.series}
                              maxLength={4}
                              onChange={(e) =>
                                updateDraft(
                                  d.id,
                                  'series',
                                  e.target.value.toUpperCase(),
                                )
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Number
                            </Label>
                            <Input
                              value={draft.number}
                              maxLength={5}
                              inputMode="numeric"
                              onChange={(e) =>
                                updateDraft(
                                  d.id,
                                  'number',
                                  e.target.value.replace(/[^\d]/g, ''),
                                )
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Draw Date
                            </Label>
                            <Input
                              type="date"
                              value={draft.drawDate}
                              onChange={(e) =>
                                updateDraft(d.id, 'drawDate', e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Status
                            </Label>
                            <select
                              value={draft.status}
                              onChange={(e) =>
                                updateDraft(d.id, 'status', e.target.value)
                              }
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <option>Result Declared</option>
                              <option>Draw Pending</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Prize Label
                            </Label>
                            <Input
                              value={draft.prize}
                              onChange={(e) =>
                                updateDraft(d.id, 'prize', e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[11px] font-semibold">
                              Visible
                            </Label>
                            <select
                              value={draft.active ? 'yes' : 'no'}
                              onChange={(e) =>
                                updateDraft(
                                  d.id,
                                  'active',
                                  e.target.value === 'yes',
                                )
                              }
                              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <option value="yes">Yes</option>
                              <option value="no">Hidden</option>
                            </select>
                          </div>
                        </div>
                        <div className="mt-3 flex justify-end">
                          <Button
                            onClick={() => handleSaveDraw(d.id)}
                            disabled={!dirty || savingId === d.id}
                            className="bg-[#7a1212] text-amber-50 hover:bg-[#5e0b0b]"
                          >
                            {savingId === d.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                            Save Changes
                          </Button>
                        </div>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* BOOKINGS */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-[#5e0b0b]">
                    Booking Records ({bookings.length})
                  </CardTitle>
                  <CardDescription>
                    Every confirmed booking made on the public site.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={loadBookings}
                  disabled={bookingsLoading}
                >
                  <RefreshCw
                    className={cn('h-4 w-4', bookingsLoading && 'animate-spin')}
                  />
                </Button>
              </CardHeader>
              <CardContent>
                {bookingsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-[#7a1212]" />
                  </div>
                ) : bookings.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No bookings yet. When a user logs in, their booking will
                    appear here.
                  </p>
                ) : (
                  <div className="max-h-[28rem] overflow-auto rounded-lg border">
                    <table className="w-full min-w-[34rem] text-sm">
                      <thead className="sticky top-0 bg-[#5e0b0b] text-amber-50">
                        <tr>
                          <th className="px-3 py-2 text-left font-semibold">
                            Name
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Phone
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Draw
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Result No.
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Time
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map((b, i) => (
                          <tr
                            key={b.id}
                            className={cn(
                              i % 2 === 0 ? 'bg-white' : 'bg-amber-50/50',
                            )}
                          >
                            <td className="px-3 py-2 font-medium">{b.name}</td>
                            <td className="px-3 py-2 text-muted-foreground">
                              {b.phone}
                            </td>
                            <td className="px-3 py-2">{b.drawName ?? '-'}</td>
                            <td className="px-3 py-2 font-mono font-semibold text-[#7a1212]">
                              {b.series && b.number
                                ? `${b.series}-${b.number}`
                                : '-'}
                            </td>
                            <td className="px-3 py-2 text-xs text-muted-foreground">
                              {new Date(b.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
