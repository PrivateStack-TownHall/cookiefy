'use client'

import React, { useCallback, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/frontend/context/AuthContext'

export default function AdminShell({
  userName,
  children,
}: {
  userName: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  const adminLinks = useMemo(
    () => [
      { name: 'Dashboard', href: '/admin', icon: 'dashboard' },
      { name: 'Kitchen Sheet', href: '/admin/kitchen-sheet', icon: 'skillet' },
      { name: 'Batch PO', href: '/admin/batches', icon: 'calendar_month' },
      { name: 'Pesanan & Resi', href: '/admin/orders', icon: 'receipt_long' },
      { name: 'Katalog & Stok', href: '/admin/products', icon: 'inventory_2' },
    ],
    []
  )

  const isActive = useCallback(
    (href: string) => {
      if (!pathname) return false
      if (href === '/admin') return pathname === '/admin'
      return pathname.startsWith(href)
    },
    [pathname]
  )

  const handleLogout = useCallback(async () => {
    setLoggingOut(true)
    try {
      await logout()
      router.push('/login')
      router.refresh()
    } finally {
      setLoggingOut(false)
    }
  }, [logout, router])

  return (
    <div className="min-h-screen bg-[#fff8f6] text-[#2e1505] flex flex-col">
      {/* 1. TOPBAR UTAMA: Logo, Title, User Info, & Aksi */}
      <header className="bg-white border-b border-[#ffeae0] sticky top-0 z-50 shadow-sm print:hidden">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-xl md:text-2xl font-extrabold text-[#4A2C1A] tracking-tight">
              Cookiefy<span className="text-[#8B5E3C]">.</span>
            </Link>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#ffdad3] text-[#764137] uppercase tracking-wider">
              Central Kitchen & CMS
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline-block text-xs font-semibold text-[#51443c]">
              {userName}
            </span>

            <Link
              href="/"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold bg-[#fff1eb] border border-[#ffeae0] text-[#6f4627] hover:bg-[#6f4627] hover:text-white hover:border-[#6f4627] transition-all shadow-sm"
              title="Buka etalase publik Cookiefy"
            >
              <span className="material-symbols-outlined text-sm">storefront</span>
              <span className="hidden sm:inline">Lihat Toko Publik</span>
            </Link>

            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold bg-white border border-[#ffeae0] text-[#991b1b] hover:bg-[#fee2e2] transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
            </button>
          </div>
        </div>

        {/* 2. SUB-BAR: MENU ADMIN DI BAWAH TOPBAR */}
        <div className="bg-[#fff1eb] border-t border-[#ffeae0]/60 px-4 sm:px-6 lg:px-8">
          <div className="max-w-8xl mx-auto py-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            {adminLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-bold transition-all shrink-0 ${
                    active
                      ? 'bg-[#6f4627] text-white shadow-sm'
                      : 'text-[#51443c] bg-white/70 hover:bg-white hover:text-[#6f4627] border border-[#ffeae0]/80'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{link.icon}</span>
                  <span>{link.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </header>

      <main className="flex-grow p-6 md:p-10 max-w-8xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
