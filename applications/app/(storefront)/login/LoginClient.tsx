'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import { loginAction } from '@/app/actions/auth'
import { useAuth } from '@/frontend/context/AuthContext'

export default function LoginClient({ callbackUrl }: { callbackUrl: string | null }) {
  const router = useRouter()
  const { setUser } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await loginAction({
        email,
        password,
        callbackUrl,
      })

      if (res.success && res.user && res.redirectTo) {
        setUser(res.user)
        router.push(res.redirectTo)
        router.refresh()
      } else {
        setError(res.error || 'Email atau password salah.')
        setLoading(false)
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat login. Silakan coba kembali.')
      setLoading(false)
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-[calc(100vh-160px)] flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md bg-[#fff1eb] border border-[#ffeae0] rounded-md p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#ffdad3] text-[#764137]">
              <span className="material-symbols-outlined text-xs">lock</span>
              Autentikasi Cookiefy
            </span>
            <h1 className="text-3xl font-extrabold text-[#2e1505] tracking-tight">
              Masuk ke Akun
            </h1>
            <p className="text-xs text-[#51443c]">
              Gunakan akun Cookiefy Anda untuk melanjutkan.
            </p>
          </div>

          {callbackUrl?.startsWith('/admin') && (
            <div className="p-3.5 rounded-md bg-[#fef3c7] border border-[#fde68a] text-[#92400e] text-xs font-semibold">
              Silakan login dengan akun <strong>ADMIN</strong> untuk mengakses panel manajemen.
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-md bg-[#ffdad6] border border-[#ba1a1a]/20 text-[#ba1a1a] text-xs font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="text-xs font-bold text-[#51443c] block mb-1">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="nama@cookiefy.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white px-4 py-3 rounded-md border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-2 focus:ring-[#6f4627]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="text-xs font-bold text-[#51443c] block mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white px-4 py-3 rounded-md border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-2 focus:ring-[#6f4627]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6f4627] text-white py-3.5 rounded-md font-bold text-sm hover:bg-[#8b5e3c] transition-all shadow-md disabled:opacity-50"
            >
              {loading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>

          <div className="pt-2 border-t border-[#ffeae0] text-center">
            <Link href="/" className="text-xs font-semibold text-[#6f4627] hover:underline">
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
