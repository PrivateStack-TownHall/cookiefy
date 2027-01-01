import React from 'react'
import Link from 'next/link'
import FooterAdminLink from '@/frontend/components/FooterAdminLink'

export default function Footer() {
  return (
    <footer className="bg-[#fff1eb] text-[#2e1505] pt-16 pb-12 mt-auto border-t border-[#ffeae0]">
      <div className="max-w-8xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Brand Column */}
        <div className="md:col-span-5 space-y-4">
          <Link href="/" className="inline-block text-3xl font-extrabold text-[#4A2C1A] tracking-tight">
            Cookiefy<span className="text-[#8B5E3C]">.</span>
          </Link>
          <p className="text-[#51443c] leading-relaxed max-w-sm text-sm">
            The Sensory Confectioner — Menghadirkan kelezatan kue kering artisanal toples 250g & 500g dengan 100% butter murni, dipanggang segar dengan sistem slot batch terjadwal.
          </p>
          <div className="flex items-center gap-4 pt-2 text-[#6f4627]">
            <span className="flex items-center gap-1.5 text-xs font-semibold bg-[#ffeae0] px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-sm">verified</span>
              100% Wijsman Butter
            </span>
            <span className="flex items-center gap-1.5 text-xs font-semibold bg-[#ffeae0] px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-sm">lock</span>
              Sealed Air-Tight Jars
            </span>
          </div>
        </div>

        {/* Links: Navigasi */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="font-bold text-[#6f4627] text-sm tracking-wider uppercase">Menu</h4>
          <ul className="space-y-2 text-sm text-[#51443c]">
            <li><Link href="/cookies" className="hover:text-[#6f4627] transition-colors">Semua Toples</Link></li>
            <li><Link href="/cookies?type=ready" className="hover:text-[#6f4627] transition-colors">Ready Stock</Link></li>
            <li><Link href="/cookies?type=po" className="hover:text-[#6f4627] transition-colors">Pre-Order Batch</Link></li>
            <li><Link href="/cart" className="hover:text-[#6f4627] transition-colors">Keranjang Belanja</Link></li>
          </ul>
        </div>

        {/* Links: Info & Bantuan */}
        <div className="md:col-span-2 space-y-3">
          <h4 className="font-bold text-[#6f4627] text-sm tracking-wider uppercase">Bantuan</h4>
          <ul className="space-y-2 text-sm text-[#51443c]">
            <li><Link href="/blog" className="hover:text-[#6f4627] transition-colors">Blog & Tips Merawat Kue</Link></li>
            <li><Link href="/about-us" className="hover:text-[#6f4627] transition-colors">Cerita Cookiefy</Link></li>
            <li><Link href="/contact-us" className="hover:text-[#6f4627] transition-colors">Hubungi Kami</Link></li>
            <FooterAdminLink />
          </ul>
        </div>

        {/* Newsletter & Kitchen Schedule */}
        <div className="md:col-span-3 space-y-3">
          <h4 className="font-bold text-[#6f4627] text-sm tracking-wider uppercase">Jadwal Batch Panggang</h4>
          <p className="text-xs text-[#51443c] leading-relaxed">
            Dapur pusat kami memproduksi dan mengirim batch kue kering setiap hari <strong>Rabu</strong> dan <strong>Sabtu</strong>. Pesan slot Anda sebelum kuota harian habis.
          </p>
          <div className="pt-2">
            <Link
              href="/cookies?type=po"
              className="inline-flex items-center gap-2 bg-[#6f4627] text-white text-xs font-bold px-4 py-2.5 rounded-md hover:bg-[#8b5e3c] transition-colors"
            >
              <span>Cek Slot Kalender PO</span>
              <span className="material-symbols-outlined text-sm">calendar_month</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-8xl mx-auto px-6 md:px-12 pt-10 mt-10 border-t border-[#ffeae0]/60 flex flex-col sm:flex-row items-center justify-between text-xs text-[#83746b] gap-4">
        <p>© 2026 Cookiefy Inc. All rights reserved. The Artisanal Digital Kitchen.</p>
        <p>Pengiriman: GoSend Instant & Ekspedisi Paxel Fragile Bersertifikasi</p>
      </div>
    </footer>
  )
}
