import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import ProductDetailClient from './ProductDetailClient'
import { prisma } from '@/backend/db/prisma'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      variants: {
        orderBy: { weightGram: 'asc' },
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!product) {
    notFound()
  }

  const batches = await prisma.batchSchedule.findMany({
    where: { isOpen: true },
    orderBy: { batchDate: 'asc' },
  })

  return (
    <>
      <Navbar />

      <main className="max-w-8xl mx-auto px-6 md:px-12 pt-8 md:pt-12 pb-24 min-h-screen">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-xs text-[#83746b] font-medium">
          <Link href="/" className="hover:text-[#6f4627] transition-colors">Home</Link>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <Link href="/cookies" className="hover:text-[#6f4627] transition-colors">Katalog Toples</Link>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <span className="text-[#2e1505] font-bold">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Product Image Gallery (rounded-md, Lazy Loading) */}
          <div className="lg:col-span-6 relative">
            <div className="bg-[#fff1eb] rounded-md overflow-hidden p-6 md:p-10 border border-[#ffeae0] shadow-sm">
              <img
                src={product.imageUrl}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="w-full h-80 sm:h-96 object-cover rounded-md shadow-md hover:scale-105 transition-transform duration-500"
              />

              {/* Multiple Images Thumbnail Gallery (if product has multiple images) */}
              {product.images && product.images.length > 1 && (
                <div className="flex gap-2 pt-4 overflow-x-auto">
                  {product.images.map((imgUrl, idx) => (
                    <div key={idx} className="w-16 h-16 rounded-md overflow-hidden border border-[#ffeae0] bg-white shrink-0">
                      <img
                        src={imgUrl}
                        alt={`${product.name} ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product Detail Content */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.isPreOrder ? (
                  <span className="text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-[#ffdad3] text-[#764137]">
                    Pre-Order Batch
                  </span>
                ) : (
                  <span className="text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-[#dcfce7] text-[#166534]">
                    Ready Stock
                  </span>
                )}
                <span className="text-xs text-[#83746b] font-medium">
                  {product.reviews.length} Ulasan
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold text-[#2e1505] tracking-tight">
                {product.name}
              </h1>
            </div>

            <p className="text-sm md:text-base text-[#51443c] leading-relaxed">
              {product.description}
            </p>

            {/* Secret Ingredients Bento (rounded-md) */}
            {product.ingredients.length > 0 && (
              <div className="p-5 bg-[#fff1eb] rounded-md border border-[#ffeae0]">
                <h4 className="font-extrabold text-xs text-[#6f4627] uppercase tracking-wider mb-3">
                  Bahan Baku Pilihan
                </h4>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ing, i) => (
                    <span
                      key={i}
                      className="text-xs font-semibold bg-white text-[#51443c] px-3 py-1.5 rounded-md border border-[#ffeae0]"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Client Interactive Purchasing Block */}
            <ProductDetailClient
              productId={product.id}
              productName={product.name}
              slug={product.slug}
              imageUrl={product.imageUrl}
              isPreOrder={product.isPreOrder}
              variants={product.variants.map((v) => ({
                id: v.id,
                size: v.size,
                price: Number(v.price),
                weightGram: v.weightGram,
                stock: v.stock,
              }))}
              batches={batches.map((b) => ({
                id: b.id,
                batchDate: b.batchDate.toISOString(),
                maxCapacityUnit: b.maxCapacityUnit,
                bookedUnitCount: b.bookedUnitCount,
                notes: b.notes,
              }))}
            />
          </div>
        </div>

        {/* Customer Reviews Section (rounded-md) */}
        <section className="mt-20 pt-12 border-t border-[#ffeae0]">
          <h3 className="text-2xl font-extrabold text-[#2e1505] mb-8">
            Ulasan Pembeli ({product.reviews.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {product.reviews.map((rev) => (
              <div key={rev.id} className="p-6 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-3">
                <div className="flex items-center text-[#6f4627]">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                      star
                    </span>
                  ))}
                </div>
                <p className="text-xs md:text-sm text-[#51443c] leading-relaxed italic">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="flex justify-between items-center text-xs text-[#83746b] pt-2 border-t border-[#ffeae0]">
                  <span className="font-bold text-[#2e1505]">{rev.authorName}</span>
                  <span className="text-[#166534] font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-xs">verified</span>
                    Pembelian Terverifikasi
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
