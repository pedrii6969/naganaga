'use client'

import { useCallback, useEffect, useState } from 'react'
import { SiteHeader } from './site-header'
import { SiteFooter } from './site-footer'
import { LoginScreen } from './login-screen'
import { CustomerDashboard } from './customer-dashboard'
import { AdminLoginDialog } from './admin-login-dialog'
import { AdminPanel } from './admin-panel'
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
  const [loadingDraws, setLoadingDraws] = useState(true)

  const [userSession, setUserSession] = useState<UserSessionData | null>(null)
  const [adminLoggedIn, setAdminLoggedIn] = useState(false)
  const [adminDialogOpen, setAdminDialogOpen] = useState(false)
  const [showAdminPanel, setShowAdminPanel] = useState(false)

  const loadDraws = useCallback(async () => {
    try {
      const res = await fetch('/api/lottery/draws')
      const data = await res.json()
      setDraws(data.draws ?? [])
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

  // Admin panel renders full-screen above everything else.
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

      {userSession ? (
        <CustomerDashboard
          draws={draws}
          loadingDraws={loadingDraws}
          session={userSession}
          onLoggedOut={() => setUserSession(null)}
        />
      ) : (
        <LoginScreen
          draws={draws}
          onLoggedIn={(s) => setUserSession(s)}
        />
      )}

      <SiteFooter />
    </div>
  )
}
