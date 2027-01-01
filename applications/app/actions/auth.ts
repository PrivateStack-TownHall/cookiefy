'use server'

import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/backend/db/prisma'
import { clearSessionCookie, setSessionCookie } from '@/backend/auth/auth'
import { sanitizeCallbackUrl } from '@/backend/auth/session'

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Format email tidak valid.'),
  password: z.string().min(1, 'Password wajib diisi.'),
  callbackUrl: z.string().optional().nullable(),
})

const DUMMY_PASSWORD_HASH =
  '$2b$10$CwTycUXWue0Thq9StjUM0uJ8u1uC5V2A7r8jM6pZ6x7y9z0a1b2c34'

export async function loginAction(input: {
  email: string
  password: string
  callbackUrl?: string | null
}) {
  try {
    const parsed = loginSchema.safeParse(input)
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || 'Data login tidak valid.',
      }
    }

    const { email, password, callbackUrl } = parsed.data
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        passwordHash: true,
      },
    })

    const hashToCompare = user?.passwordHash ?? DUMMY_PASSWORD_HASH
    const passwordMatch = await bcrypt.compare(password, hashToCompare)

    if (!user || !user.passwordHash || !passwordMatch) {
      return { success: false, error: 'Email atau password salah.' }
    }

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })

    const safeCallback = sanitizeCallbackUrl(callbackUrl)
    let redirectTo = '/'
    let accessWarning: string | undefined

    if (user.role === 'ADMIN') {
      redirectTo = safeCallback ?? '/admin'
    } else if (safeCallback && safeCallback.startsWith('/admin')) {
      redirectTo = '/?error=forbidden'
      accessWarning = 'Akses ditolak. Akun Anda tidak memiliki hak ADMIN.'
    } else if (safeCallback) {
      redirectTo = safeCallback
    }

    return {
      success: true,
      redirectTo,
      accessWarning,
      user: {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    }
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, error: 'Gagal melakukan login. Silakan coba kembali.' }
  }
}

export async function logoutAction() {
  await clearSessionCookie()
  return { success: true }
}
