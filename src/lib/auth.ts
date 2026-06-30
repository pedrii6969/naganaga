import crypto from 'crypto'
import {
  ADMIN_COOKIE_NAME,
  USER_COOKIE_NAME,
} from './auth-constants'

// Re-export the shared constants so existing imports keep working.
export {
  ADMIN_COOKIE_NAME,
  USER_COOKIE_NAME,
  ADMIN_TOKEN_HEADER,
  USER_TOKEN_HEADER,
} from './auth-constants'

// Hardcoded admin credentials (as specified by the operator).
export const ADMIN_USERNAME = 'pritambuddy6969'
export const ADMIN_PASSWORD = 'pritam69lover'

// A stable secret used to sign session tokens. In production this would live in
// an environment variable, but a fixed fallback keeps sessions stable across
// restarts in this sandbox.
const SESSION_SECRET =
  process.env.SESSION_SECRET || 'nagaland-lottery-stable-session-secret-2024'

const USER_COOKIE = USER_COOKIE_NAME
const ADMIN_COOKIE = ADMIN_COOKIE_NAME

function sign(payload: string): string {
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('hex')
  return `${payload}.${sig}`
}

export function signToken(payload: Record<string, unknown>): string {
  const json = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return sign(json)
}

export function verifyToken<T = Record<string, unknown>>(
  token: string | undefined | null,
): T | null {
  if (!token) return null
  // Token format: `base64url(json).hex(signature)` — exactly one dot. Both
  // base64url and hex alphabets exclude '.', so splitting on the dot is safe.
  const dot = token.indexOf('.')
  if (dot < 0) return null
  const jsonPart = token.slice(0, dot)
  const sigPart = token.slice(dot + 1)

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(jsonPart)
    .digest('hex')

  if (sigPart !== expectedSig) return null

  try {
    return JSON.parse(Buffer.from(jsonPart, 'base64url').toString('utf8')) as T
  } catch {
    return null
  }
}

export interface UserSession {
  phone: string
  name: string
  bookingId: string
  type?: 'user'
}

export interface AdminSession {
  username: string
  role: 'admin'
  type?: 'admin'
}

export function createUserToken(session: UserSession): string {
  return signToken({ ...session, type: 'user' })
}

export function createAdminToken(session: AdminSession): string {
  return signToken({ ...session, type: 'admin' })
}
