import type { NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import {
  ADMIN_COOKIE_NAME,
  USER_COOKIE_NAME,
  ADMIN_TOKEN_HEADER,
  USER_TOKEN_HEADER,
} from './auth-constants'
import {
  verifyToken,
  type AdminSession,
  type UserSession,
} from './auth'

// When the site is loaded inside a cross-origin preview iframe (the default
// preview surface), `sameSite: 'lax'` httpOnly cookies are NOT sent on fetch
// requests originating from the iframe. To make auth work in every environment
// (localhost, cross-origin preview, and iframes) we ALSO accept the session
// token via these custom request headers. The client stores the token in
// localStorage and attaches it to every admin/user fetch call.
export { ADMIN_TOKEN_HEADER, USER_TOKEN_HEADER }

async function readToken(
  req: NextRequest,
  cookieName: string,
  headerName: string,
): Promise<string | null> {
  // Header takes priority (works cross-origin). Cookie is the fallback for
  // same-origin requests.
  const headerVal = req.headers.get(headerName)
  if (headerVal) return headerVal
  const cookieStore = await cookies()
  const cookieVal = cookieStore.get(cookieName)?.value
  return cookieVal ?? null
}

export async function getAdminSession(
  req: NextRequest,
): Promise<AdminSession | null> {
  const token = await readToken(req, ADMIN_COOKIE_NAME, ADMIN_TOKEN_HEADER)
  const session = verifyToken<AdminSession>(token)
  if (!session || session.type !== 'admin' || session.role !== 'admin') {
    return null
  }
  return session
}

export async function getUserSession(
  req: NextRequest,
): Promise<UserSession | null> {
  const token = await readToken(req, USER_COOKIE_NAME, USER_TOKEN_HEADER)
  const session = verifyToken<UserSession>(token)
  if (!session || session.type !== 'user') {
    return null
  }
  return session
}
