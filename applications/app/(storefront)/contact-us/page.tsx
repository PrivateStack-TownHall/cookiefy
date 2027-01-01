import React from 'react'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'

export default function ContactUsPage() {
  return (
    <>
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 md:px-12 pt-12 pb-24 min-h-screen space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
            Hubungi Dapur Cookiefy
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#2e1505]">
            Ada Pertanyaan atau Pesanan Khusus?
          </h1>
          <p className="text-xs md:text-sm text-[#51443c] max-w-lg mx-auto">
            Kami siap melayani kebutuhan hampers korporat, pemesanan jumlah besar (bulk order), atau pertanyaan seputar jadwal batch baking toples.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Info cards (rounded-md) */}
          <div className="space-y-4">
            <div className="p-6 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-2">
              <span className="material-symbols-outlined text-2xl text-[#6f4627]">chat</span>
              <h3 className="font-extrabold text-sm text-[#2e1505]">WhatsApp Customer Care</h3>
              <p className="text-xs text-[#51443c]">Pelayanan respons cepat Senin – Sabtu (08.00 – 17.00 WIB)</p>
              <a
                href="https://wa.me/6281299998888"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block pt-1 text-xs font-bold text-[#6f4627] hover:underline"
              >
                +62 812-9999-8888 →
              </a>
            </div>

            <div className="p-6 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-2">
              <span className="material-symbols-outlined text-2xl text-[#6f4627]">storefront</span>
              <h3 className="font-extrabold text-sm text-[#2e1505]">Central Kitchen & Dispatch</h3>
              <p className="text-xs text-[#51443c]">
                Jl. Senopati No. 42, Kebayoran Baru, Jakarta Selatan, 12190
              </p>
              <span className="text-[11px] text-[#83746b] block">
                *Titik asal penjemputan armada GoSend Instant & Paxel
              </span>
            </div>
          </div>

          {/* Quick Inquiry Form (rounded-md) */}
          <form className="p-6 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-4">
            <h3 className="font-extrabold text-sm text-[#2e1505]">Kirim Pesan Cepat</h3>
            <div>
              <label className="text-xs font-bold text-[#51443c] block mb-1">Nama</label>
              <input
                type="text"
                placeholder="Nama Anda"
                className="w-full bg-white p-2.5 rounded-md border border-[#ffeae0] text-xs text-[#2e1505]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#51443c] block mb-1">WhatsApp / Email</label>
              <input
                type="text"
                placeholder="0812... / email@anda.com"
                className="w-full bg-white p-2.5 rounded-md border border-[#ffeae0] text-xs text-[#2e1505]"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[#51443c] block mb-1">Pesan / Request Hampers</label>
              <textarea
                rows={3}
                placeholder="Tuliskan kebutuhan atau pertanyaan Anda..."
                className="w-full bg-white p-2.5 rounded-md border border-[#ffeae0] text-xs text-[#2e1505]"
              />
            </div>
            <button
              type="button"
              className="w-full bg-[#6f4627] text-white py-3 rounded-md text-xs font-bold hover:bg-[#8b5e3c] transition-colors shadow-sm"
            >
              Kirim Pesan
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </>
  )
}
