'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { logoutAction } from '@/app/actions/auth'

export interface AuthUser {
  userId: string
  email: string
  name: string
  role: 'GUEST' | 'MEMBER' | 'ADMIN'
}

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  setUser: (user: AuthUser | null) => void
  refreshSession: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' })
      if (!res.ok) {
        setUser(null)
        return
      }
      const data = (await res.json()) as { user?: AuthUser | null }
      setUser(data.user ?? null)
    } catch {
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: AuthUser | null }) => {
        if (active) {
          setUser(data.user ?? null)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setUser(null)
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  const logout = useCallback(async () => {
    await logoutAction()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      setUser,
      refreshSession,
      logout,
    }),
    [user, loading, refreshSession, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
