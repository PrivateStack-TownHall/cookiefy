import React from 'react'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'

export default function AboutUsPage() {
  return (
    <>
      <Navbar />

      <main className="max-w-8xl mx-auto px-6 md:px-12 pt-12 pb-24 min-h-screen space-y-16">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
            Cerita Di Balik Dapur Cookiefy
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#2e1505] tracking-tight">
            The Sensory Confectioner
          </h1>
          <p className="text-sm md:text-base text-[#51443c] leading-relaxed">
            Cookiefy lahir dari kecintaan mendalam terhadap kue kering artisanal bertekstur sempurna. Kami mendedikasikan waktu untuk meracik adonan dengan 100% butter Wijsman murni, keju Edam Belanda berumur, dan potongan cokelat couverture asli tanpa bahan sintetis.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#fff1eb] p-8 rounded-md border border-[#ffeae0] space-y-3">
            <span className="material-symbols-outlined text-3xl text-[#6f4627]">egg</span>
            <h3 className="font-extrabold text-base text-[#2e1505]">Bahan Alami Pilihan</h3>
            <p className="text-xs text-[#51443c] leading-relaxed">
              Kuning telur omega kampung, butter Prancis, dan gula tebu murni. Kami menolak perisa buatan dan pemanis buatan.
            </p>
          </div>

          <div className="bg-[#fff1eb] p-8 rounded-md border border-[#ffeae0] space-y-3">
            <span className="material-symbols-outlined text-3xl text-[#6f4627]">schedule</span>
            <h3 className="font-extrabold text-base text-[#2e1505]">Sistem Batch Terjadwal</h3>
            <p className="text-xs text-[#51443c] leading-relaxed">
              Kue kering dipanggang segar sesuai tanggal kuota batch agar toples yang tiba di meja Anda berada pada titik puncak kerenyahannya.
            </p>
          </div>

          <div className="bg-[#fff1eb] p-8 rounded-md border border-[#ffeae0] space-y-3">
            <span className="material-symbols-outlined text-3xl text-[#6f4627]">lock</span>
            <h3 className="font-extrabold text-base text-[#2e1505]">Sealed Air-Tight Jars</h3>
            <p className="text-xs text-[#51443c] leading-relaxed">
              Setiap toples disegel menggunakan teknologi aluminium induction seal kedap udara yang melindungi kualitas kue dari kelembapan udara.
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
