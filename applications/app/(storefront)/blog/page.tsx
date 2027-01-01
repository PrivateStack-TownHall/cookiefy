import React from 'react'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import { fetchArticles } from '@/backend/services/blog'

export default async function BlogPage() {
  const articles = await fetchArticles()

  return (
    <>
      <Navbar />

      <main className="max-w-8xl mx-auto px-6 md:px-12 pt-8 pb-24 min-h-screen">
        <div className="mb-12 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
            Jurnal Dapur & Tips
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#2e1505] tracking-tight">
            Cerita, Resep & Tips Kue Kering
          </h1>
          <p className="text-sm md:text-base text-[#51443c] max-w-xl">
            Kumpulan artikel dan panduan seputar seni memanggang kue artisanal, tips menjaga kesegaran toples, dan wawasan bahan baku premium.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.map((art) => (
            <article
              key={art.id}
              className="bg-[#fff1eb] rounded-md overflow-hidden border border-[#ffeae0] flex flex-col justify-between group hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-[#ffeae0]">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#6f4627] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {art.category}
                  </span>
                </div>

                <div className="p-6 space-y-2">
                  <span className="text-[11px] text-[#83746b] font-medium block">
                    {art.date} • {art.readTime}
                  </span>
                  <h3 className="font-extrabold text-lg text-[#2e1505] group-hover:text-[#6f4627] transition-colors leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-xs text-[#51443c] leading-relaxed line-clamp-3">
                    {art.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <span className="text-xs font-bold text-[#6f4627] flex items-center gap-1 group-hover:gap-2 transition-all">
                  <span>Baca Selengkapnya</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </>
  )
}
