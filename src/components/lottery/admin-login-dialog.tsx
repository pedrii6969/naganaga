'use client'

import { useState } from 'react'
import { Loader2, Lock, ShieldAlert, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { adminToken } from '@/lib/client-auth'

interface AdminLoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function AdminLoginDialog({
  open,
  onOpenChange,
  onSuccess,
}: AdminLoginDialogProps) {
  const { toast } = useToast()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        toast({
          title: 'Access denied',
          description: data?.error || 'Invalid admin credentials.',
          variant: 'destructive',
        })
        setLoading(false)
        return
      }
      // Persist the admin token so it can be sent on every admin API call via
      // the x-admin-token header (works inside the cross-origin preview iframe
      // where cookies alone are not sent).
      if (data.token) {
        adminToken.set(data.token)
      }
      toast({
        title: 'Welcome, Admin',
        description: 'You are now signed in to the control panel.',
      })
      setUsername('')
      setPassword('')
      onOpenChange(false)
      onSuccess()
    } catch {
      toast({
        title: 'Something went wrong',
        description: 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-[#5e0b0b] text-amber-300">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <DialogTitle className="text-center text-xl text-[#5e0b0b]">
            Admin Login
          </DialogTitle>
          <DialogDescription className="text-center">
            Restricted area. Authorised personnel only.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleLogin} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="admin-user" className="text-sm font-semibold">
              Username
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="admin-user"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pl-9"
                autoComplete="username"
                placeholder="Enter admin username"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-pass" className="text-sm font-semibold">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9"
                autoComplete="current-password"
                placeholder="Enter admin password"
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
                <Loader2 className="h-4 w-4 animate-spin" /> Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
