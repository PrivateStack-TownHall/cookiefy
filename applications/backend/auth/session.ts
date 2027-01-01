import crypto from 'crypto'

export const SESSION_COOKIE_NAME = 'cookiefy_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 hari

export type UserRole = 'GUEST' | 'MEMBER' | 'ADMIN'

export interface SessionPayload {
  userId: string
  email: string
  name: string
  role: UserRole
  exp: number // Unix timestamp (detik)
}

function getAuthSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret || secret.trim().length < 16 || secret === 'your-secret-key') {
    throw new Error('NEXTAUTH_SECRET belum dikonfigurasi dengan benar.')
  }
  return secret
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url')
}

export function createSessionToken(user: Omit<SessionPayload, 'exp'>): string {
  const secret = getAuthSecret()
  const payload: SessionPayload = {
    userId: user.userId,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = signPayload(encoded, secret)
  return `${encoded}.${signature}`
}

function isValidRole(value: unknown): value is UserRole {
  return value === 'GUEST' || value === 'MEMBER' || value === 'ADMIN'
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null

  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [encoded, receivedSig] = parts
  if (!encoded || !receivedSig) return null

  let secret: string
  try {
    secret = getAuthSecret()
  } catch {
    return null
  }

  const expectedSig = signPayload(encoded, secret)
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  const receivedBuf = Buffer.from(receivedSig, 'utf8')

  if (expectedBuf.length !== receivedBuf.length) return null
  if (!crypto.timingSafeEqual(expectedBuf, receivedBuf)) return null

  try {
    const parsed: unknown = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!parsed || typeof parsed !== 'object') return null

    const data = parsed as Record<string, unknown>
    if (
      typeof data.userId !== 'string' ||
      typeof data.email !== 'string' ||
      typeof data.name !== 'string' ||
      !isValidRole(data.role) ||
      typeof data.exp !== 'number' ||
      !Number.isFinite(data.exp)
    ) {
      return null
    }

    if (data.exp <= Math.floor(Date.now() / 1000)) {
      return null
    }

    return {
      userId: data.userId,
      email: data.email,
      name: data.name,
      role: data.role,
      exp: data.exp,
    }
  } catch {
    return null
  }
}

export function parseCookieValue(
  cookieHeader: string | undefined,
  name: string
): string | null {
  if (!cookieHeader) return null
  const cookies = cookieHeader.split(';')
  for (const part of cookies) {
    const eqIndex = part.indexOf('=')
    if (eqIndex === -1) continue
    const key = part.slice(0, eqIndex).trim()
    if (key === name) {
      const rawVal = part.slice(eqIndex + 1).trim()
      try {
        return decodeURIComponent(rawVal)
      } catch {
        return rawVal
      }
    }
  }
  return null
}

export function getSessionFromCookieHeader(
  cookieHeader: string | undefined
): SessionPayload | null {
  const token = parseCookieValue(cookieHeader, SESSION_COOKIE_NAME)
  return verifySessionToken(token)
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  }
}

export function sanitizeCallbackUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null
  const trimmed = url.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return null
  }
  return trimmed
}
