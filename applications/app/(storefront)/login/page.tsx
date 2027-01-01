import React from 'react'
import { redirect } from 'next/navigation'
import { getSession } from '@/backend/auth/auth'
import { sanitizeCallbackUrl } from '@/backend/auth/session'
import LoginClient from './LoginClient'

export const dynamic = 'force-dynamic'

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSession()
  if (session) {
    redirect(session.role === 'ADMIN' ? '/admin' : '/')
  }

  const { callbackUrl } = await searchParams
  const safeCallbackUrl = sanitizeCallbackUrl(callbackUrl)

  return <LoginClient callbackUrl={safeCallbackUrl} />
}
