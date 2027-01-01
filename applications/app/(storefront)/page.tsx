import React from 'react'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import HomeProductCard from '@/frontend/components/HomeProductCard'
import { prisma } from '@/backend/db/prisma'
import { formatBatchDate } from '@/shared/format'

export const dynamic = 'force-dynamic'

interface HomePageProps {
  searchParams: Promise<{ error?: string }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [{ error }, products, batches, reviews] = await Promise.all([
    searchParams,
    prisma.product.findMany({
      include: {
        variants: {
          orderBy: { weightGram: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.batchSchedule.findMany({
      where: { isOpen: true },
      orderBy: { batchDate: 'asc' },
      take: 3,
    }),
    prisma.review.findMany({
      take: 3,
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return (
    <>
      <Navbar />

      <main className="min-h-screen">
        {error === 'forbidden' && (
          <div className="max-w-8xl mx-auto px-6 md:px-12 pt-6">
            <div className="p-4 rounded-md bg-[#ffdad6] border border-[#ba1a1a]/20 text-[#ba1a1a] text-xs font-bold flex items-center justify-between gap-4">
              <span>Akses ditolak. Halaman Admin hanya dapat diakses oleh akun dengan role ADMIN.</span>
              <Link href="/" className="underline shrink-0">
                Tutup
              </Link>
            </div>
          </div>
        )}

        {/* Hero Section */}
        <section className="max-w-8xl mx-auto px-6 md:px-12 pt-8 pb-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ffdad3] text-[#764137] text-xs font-bold tracking-widest uppercase">
              <span className="material-symbols-outlined text-sm">schedule</span>
              Slot Batch Minggu Ini Dibuka
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-[#2e1505] tracking-tight leading-[1.1]">
              Sensasi Kelezatan <br />
              <span className="text-[#6f4627]">Kue Kering</span> Toples.
            </h1>

            <p className="text-base md:text-lg text-[#51443c] max-w-lg leading-relaxed">
              Dipanggang artisanal dengan 100% mentega Wijsman murni, keju Edam Belanda tua, dan cokelat couverture mewah. Tersedia dalam ukuran toples 250g & 500g kedap udara.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/cookies"
                className="rounded-md bg-[#6f4627] text-white px-8 py-4 font-bold text-sm md:text-base hover:bg-[#8b5e3c] hover:scale-105 transition-all shadow-xl shadow-[#6f4627]/20 flex items-center gap-2"
              >
                <span>Pesan Toples Sekarang</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
              <Link
                href="/cookies?type=po"
                className="rounded-md border-2 border-[#d5c3b8] px-8 py-4 font-bold text-sm md:text-base text-[#6f4627] hover:bg-[#ffeae0] transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-sm">calendar_month</span>
                <span>Jadwal Batch PO</span>
              </Link>
            </div>

            {/* Social Proof */}
            <div className="flex items-center gap-4 pt-6">
              <div className="flex -space-x-3">
                <div className="w-10 h-10 rounded-full bg-[#8b5e3c] border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  SW
                </div>
                <div className="w-10 h-10 rounded-full bg-[#6f4627] border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  BS
                </div>
                <div className="w-10 h-10 rounded-full bg-[#764137] border-2 border-white flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  CN
                </div>
              </div>
              <p className="text-xs font-medium text-[#51443c]">
                <strong className="text-[#6f4627] font-bold">2,500+ Toples Terjual</strong> dengan ulasan bintang 5
              </p>
            </div>
          </div>

          {/* Hero Visual Banner (rounded-md, Lazy Loading) */}
          <div className="lg:col-span-6 relative">
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#ffdbc9] rounded-full blur-3xl opacity-50 -z-10"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#ffdad3] rounded-full blur-3xl opacity-50 -z-10"></div>
            <div className="relative rounded-md overflow-hidden shadow-2xl bg-[#fff1eb] p-6 sm:p-10 border border-[#ffeae0]">
              <img
                src="https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=900&q=80"
                alt="Golden Nastar Wisman Premium"
                loading="lazy"
                decoding="async"
                className="w-full h-80 sm:h-96 object-cover rounded-md transform hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute bottom-10 left-10 bg-white/95 backdrop-blur-md px-5 py-3 rounded-md shadow-xl flex items-center gap-3 border border-[#ffeae0]">
                <div className="w-10 h-10 rounded-md bg-[#ffeae0] text-[#6f4627] flex items-center justify-center">
                  <span className="material-symbols-outlined text-xl">workspace_premium</span>
                </div>
                <div>
                  <p className="font-bold text-xs text-[#2e1505]">Golden Nastar Wisman</p>
                  <p className="text-[11px] text-[#83746b]">Toples Segel Kedap Udara</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Batch Schedule Banner */}
        <section className="bg-[#fff1eb] py-8 border-y border-[#ffeae0]">
          <div className="max-w-8xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-3xl text-[#6f4627]">event_available</span>
              <div>
                <h3 className="font-extrabold text-[#2e1505] text-lg">Kalender Batch Panggang Terbuka</h3>
                <p className="text-xs text-[#51443c]">Pilih tanggal pengiriman Anda saat checkout toples</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {batches.map((b) => {
                const remaining = Math.max(0, b.maxCapacityUnit - b.bookedUnitCount)
                return (
                  <div
                    key={b.id}
                    className="bg-white px-4 py-2.5 rounded-md border border-[#ffeae0] shadow-sm flex items-center gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#6f4627]">{formatBatchDate(b.batchDate)}</p>
                      <p className="text-[#83746b] text-[11px]">{b.notes || 'Batch Reguler'}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        remaining <= 0
                          ? 'bg-[#fee2e2] text-[#991b1b]'
                          : 'bg-[#ffdad3] text-[#764137]'
                      }`}
                    >
                      {remaining <= 0 ? 'Penuh' : `Sisa ${remaining} Slot`}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Bestseller Catalog Grid */}
        <section className="max-w-8xl mx-auto px-6 md:px-12 py-16 md:py-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c] block mb-1">
                Koleksi Paling Dicari
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#2e1505]">
                Katalog Kue Kering Toples
              </h2>
            </div>
            <Link
              href="/cookies"
              className="text-xs font-bold text-[#6f4627] hover:text-[#8b5e3c] flex items-center gap-1 group"
            >
              <span>Lihat Semua Produk</span>
              <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <HomeProductCard
                key={product.id}
                id={product.id}
                slug={product.slug}
                name={product.name}
                description={product.description}
                imageUrl={product.imageUrl}
                isPreOrder={product.isPreOrder}
                variants={product.variants.map((v) => ({
                  id: v.id,
                  size: v.size,
                  price: Number(v.price),
                  weightGram: v.weightGram,
                  stock: v.stock,
                }))}
              />
            ))}
          </div>
        </section>

        {/* Sensory Story */}
        <section className="bg-[#fff1eb] py-20 border-t border-[#ffeae0]">
          <div className="max-w-8xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#764137]">
                Kualitas Tanpa Kompromi
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#2e1505] leading-snug">
                Rahasia Kenikmatan <br />
                <span className="text-[#6f4627]">Resep Warisan & Butter Murni</span>
              </h2>
              <p className="text-sm md:text-base text-[#51443c] leading-relaxed">
                Kami percaya kue kering terbaik lahir dari bahan baku murni. Tidak ada perisa sintetis, tanpa pengawet tambahan, dan setiap toples disegel rapat dengan teknologi induction seal agar renyahnya bertahan hingga 3 bulan.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-white rounded-md border border-[#ffeae0]">
                  <span className="material-symbols-outlined text-[#6f4627] text-2xl mb-1">bakery_dining</span>
                  <h4 className="font-bold text-sm text-[#2e1505]">Wijsman & French Butter</h4>
                  <p className="text-xs text-[#83746b] mt-1">Aroma mentega yang harum dan lembut lumer di lidah.</p>
                </div>
                <div className="p-4 bg-white rounded-md border border-[#ffeae0]">
                  <span className="material-symbols-outlined text-[#6f4627] text-2xl mb-1">local_shipping</span>
                  <h4 className="font-bold text-sm text-[#2e1505]">Ekspedisi Khusus Fragile</h4>
                  <p className="text-xs text-[#83746b] mt-1">Bubble wrap tebal & hardbox aman kirim ke seluruh kota.</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=800&q=80"
                alt="Kastengel Keju Edam Panggang"
                loading="lazy"
                decoding="async"
                className="w-full h-96 object-cover rounded-md shadow-xl border border-[#ffeae0]"
              />
            </div>
          </div>
        </section>

        {/* Customer Reviews Section (rounded-md) */}
        <section className="max-w-8xl mx-auto px-6 md:px-12 py-20">
          <div className="text-center max-w-xl mx-auto mb-14 space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
              Kata Mereka
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#2e1505]">
              Ulasan Pembeli Terverifikasi
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
                <div className="flex items-center text-[#6f4627]">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                  ))}
                </div>
                <p className="text-xs md:text-sm text-[#51443c] italic leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="pt-2 border-t border-[#ffeae0] flex justify-between items-center text-xs">
                  <span className="font-bold text-[#2e1505]">{rev.authorName}</span>
                  <span className="text-[#166534] font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">verified</span>
                    Terverifikasi
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
