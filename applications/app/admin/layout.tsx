import React from 'react'
import { redirect } from 'next/navigation'
import { getSession } from '@/backend/auth/auth'
import AdminShell from './AdminShell'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()

  if (!session) {
    redirect('/login?callbackUrl=/admin')
  }

  if (session.role !== 'ADMIN') {
    redirect('/?error=forbidden')
  }

  return <AdminShell userName={session.name}>{children}</AdminShell>
}
