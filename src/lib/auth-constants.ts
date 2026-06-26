// Pure constants shared between client and server code. This module must NOT
// import any server-only APIs (next/headers, crypto, etc.) so it is safe to
// import from client components.

export const ADMIN_TOKEN_HEADER = 'x-admin-token'
export const USER_TOKEN_HEADER = 'x-user-token'

export const ADMIN_COOKIE_NAME = 'nsl_admin_session'
export const USER_COOKIE_NAME = 'nsl_user_session'
