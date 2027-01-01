import { cookies } from 'next/headers'
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  getSessionCookieOptions,
  verifySessionToken,
  type SessionPayload,
  type UserRole,
} from '@/backend/auth/session'

export class AuthError extends Error {
  status: 401 | 403

  constructor(message: string, status: 401 | 403) {
    super(message)
    this.status = status
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(token)
}

export async function setSessionCookie(user: {
  userId: string
  email: string
  name: string
  role: UserRole
}) {
  const token = createSessionToken(user)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions())
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    ...getSessionCookieOptions(),
    maxAge: 0,
  })
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession()
  if (!session) {
    throw new AuthError('Silakan login terlebih dahulu.', 401)
  }
  if (session.role !== 'ADMIN') {
    throw new AuthError('Akses ditolak. Fitur ini hanya untuk ADMIN.', 403)
  }
  return session
}
