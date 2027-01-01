'use client'

import React, { Suspense, useState, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCart } from '@/frontend/context/CartContext'
import { useAuth } from '@/frontend/context/AuthContext'

interface NavLinkItem {
  name: string
  href: string
}

function DesktopNavLinks({ navLinks }: { navLinks: NavLinkItem[] }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const typeParam = searchParams?.get('type')

  const isActive = useCallback(
    (href: string) => {
      if (!pathname) return false
      if (href === '/') return pathname === '/'
      if (href === '/cookies') {
        return pathname === '/cookies' && !typeParam
      }
      if (href === '/cookies?type=ready') {
        return pathname === '/cookies' && typeParam === 'ready'
      }
      if (href === '/cookies?type=po') {
        return pathname === '/cookies' && typeParam === 'po'
      }
      return pathname.startsWith(href)
    },
    [pathname, typeParam]
  )

  return (
    <div className="hidden lg:flex items-center gap-8">
      {navLinks.map((link) => {
        const active = isActive(link.href)
        return (
          <Link
            key={link.name}
            href={link.href}
            className={`text-sm font-semibold transition-all duration-200 tracking-tight ${
              active
                ? 'text-[#6f4627] font-bold border-b-2 border-[#6f4627] pb-1'
                : 'text-[#51443c] hover:text-[#6f4627] hover:scale-105'
            }`}
          >
            {link.name}
          </Link>
        )
      })}
    </div>
  )
}

export default function Navbar() {
  const router = useRouter()
  const { totalCount } = useCart()
  const { user, loading: authLoading, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isAdmin = user?.role === 'ADMIN'

  const handleLogout = useCallback(async () => {
    setMobileMenuOpen(false)
    await logout()
    router.push('/')
    router.refresh()
  }, [logout, router])

  const navLinks = useMemo<NavLinkItem[]>(
    () => [
      { name: 'Home', href: '/' },
      { name: 'Koleksi Toples', href: '/cookies' },
      { name: 'Freshly Baked', href: '/cookies?type=ready' },
      { name: 'Pre-Order Batch', href: '/cookies?type=po' },
      { name: 'Blog & Tips', href: '/blog' },
      { name: 'About Us', href: '/about-us' },
    ],
    []
  )

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev)
  }, [])

  return (
    <nav className="sticky top-0 w-full z-50 bg-[#fff8f6]/85 backdrop-blur-xl border-b border-[#ffeae0]/60 transition-colors duration-300">
      <div className="flex justify-between items-center px-6 md:px-12 py-4 max-w-8xl mx-auto">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl md:text-3xl font-extrabold text-[#4A2C1A] font-headline tracking-tight group-hover:text-[#6f4627] transition-colors">
            Cookiefy<span className="text-[#8B5E3C]">.</span>
          </span>
          <span className="hidden sm:inline-block text-[10px] font-bold tracking-widest uppercase bg-[#efe0cd] text-[#6d6354] px-2 py-0.5 rounded-full">
            Artisanal
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <Suspense
          fallback={
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-sm font-semibold text-[#51443c] hover:text-[#6f4627]"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          }
        >
          <DesktopNavLinks navLinks={navLinks} />
        </Suspense>

        {/* Actions (Auth, Cart, Mobile Toggle) */}
        <div className="flex items-center gap-3 md:gap-4">
          {!authLoading && !user && (
            <Link
              href="/login"
              className="hidden sm:flex items-center gap-1 text-xs font-semibold text-[#6f4627] bg-[#efe0cd] hover:bg-[#ffdbc9] transition-colors px-3 py-1.5 rounded-md"
            >
              <span className="material-symbols-outlined text-sm">login</span>
              <span>Masuk</span>
            </Link>
          )}

          {!authLoading && user && (
            <div className="hidden sm:flex items-center gap-2">
              {isAdmin ? (
                <Link
                  href="/admin"
                  className="flex items-center gap-1 text-xs font-semibold text-[#6d6354] bg-[#efe0cd] hover:bg-[#ffdbc9] transition-colors px-3 py-1.5 rounded-md"
                  title="Portal Admin / Dapur"
                >
                  <span className="material-symbols-outlined text-sm">dashboard</span>
                  <span>Admin</span>
                </Link>
              ) : (
                <span className="text-xs font-semibold text-[#51443c] px-2">
                  {user.name}
                </span>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs font-semibold text-[#991b1b] bg-white border border-[#ffeae0] hover:bg-[#fee2e2] transition-colors px-3 py-1.5 rounded-md"
              >
                <span className="material-symbols-outlined text-sm">logout</span>
                <span>Keluar</span>
              </button>
            </div>
          )}

          {/* Cart Button (rounded-md) */}
          <Link
            href="/cart"
            className="p-2.5 relative rounded-md bg-[#ffeae0] hover:bg-[#ffdbc9] transition-transform duration-200 hover:scale-105 text-[#6f4627] flex items-center justify-center"
            aria-label="Keranjang Belanja"
          >
            <span className="material-symbols-outlined text-xl">shopping_cart</span>
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#764137] text-white text-[11px] w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-md animate-bounce">
                {totalCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Toggle (rounded-md) */}
          <button
            onClick={toggleMobileMenu}
            className="lg:hidden p-2 rounded-md hover:bg-[#ffeae0] text-[#6f4627]"
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-6 pt-3 pb-6 bg-[#fff8f6] border-b border-[#ffeae0] space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-semibold text-[#51443c] hover:text-[#6f4627]"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#ffeae0] space-y-2">
            {!authLoading && !user && (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-2 text-sm font-bold text-[#6f4627]"
              >
                <span className="material-symbols-outlined text-base">login</span>
                <span>Masuk</span>
              </Link>
            )}

            {!authLoading && user && (
              <>
                {isAdmin ? (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-2 text-sm font-bold text-[#6f4627]"
                  >
                    <span className="material-symbols-outlined text-base">dashboard</span>
                    <span>Portal Admin / Kitchen Sheet</span>
                  </Link>
                ) : (
                  <p className="py-1 text-xs font-semibold text-[#51443c]">
                    Masuk sebagai {user.name}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 py-2 text-sm font-bold text-[#991b1b]"
                >
                  <span className="material-symbols-outlined text-base">logout</span>
                  <span>Keluar</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
