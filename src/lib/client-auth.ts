'use client'

import { ADMIN_TOKEN_HEADER, USER_TOKEN_HEADER } from '@/lib/auth-constants'

// Client-side token storage. We keep the session tokens in localStorage so
// they survive reloads and are attached to every API request via a custom
// header. This works in every environment (same-origin, cross-origin preview,
// and iframes) where httpOnly cookies alone can fail.

const ADMIN_KEY = 'nsl_admin_token'
const USER_KEY = 'nsl_user_token'

function lsGet(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function lsSet(key: string, value: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // ignore
  }
}

function lsDel(key: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

export const adminToken = {
  get: () => lsGet(ADMIN_KEY),
  set: (t: string) => lsSet(ADMIN_KEY, t),
  clear: () => lsDel(ADMIN_KEY),
}

export const userToken = {
  get: () => lsGet(USER_KEY),
  set: (t: string) => lsSet(USER_KEY, t),
  clear: () => lsDel(USER_KEY),
}

// Wrapper around fetch that injects the available auth tokens into the
// appropriate headers. Use this for any call to an authenticated API route.
export function authFetch(
  input: string | URL,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers || {})
  const a = adminToken.get()
  if (a) headers.set(ADMIN_TOKEN_HEADER, a)
  const u = userToken.get()
  if (u) headers.set(USER_TOKEN_HEADER, u)
  return fetch(input, { ...init, headers })
}
