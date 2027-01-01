'use client'

import React from 'react'
import Link from 'next/link'
import { useAuth } from '@/frontend/context/AuthContext'

export default function FooterAdminLink() {
  const { user, loading } = useAuth()
  if (loading || user?.role !== 'ADMIN') return null

  return (
    <li>
      <Link href="/admin" className="hover:text-[#6f4627] transition-colors">
        Portal Admin / Dapur
      </Link>
    </li>
  )
}
