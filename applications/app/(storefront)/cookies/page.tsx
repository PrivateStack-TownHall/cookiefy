import React from 'react'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import HomeProductCard from '@/frontend/components/HomeProductCard'
import { prisma } from '@/backend/db/prisma'
import { Prisma } from '@prisma/client'

export const dynamic = 'force-dynamic'

interface CatalogPageProps {
  searchParams: Promise<{ type?: string }>
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const { type } = await searchParams

  let whereClause: Prisma.ProductWhereInput = {}
  if (type === 'ready') {
    whereClause = { isPreOrder: false }
  } else if (type === 'po') {
    whereClause = { isPreOrder: true }
  }

  const [products, totalProductsCount] = await Promise.all([
    prisma.product.findMany({
      where: whereClause,
      include: {
        variants: {
          orderBy: { weightGram: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count(),
  ])

  return (
    <>
      <Navbar />

      <main className="max-w-8xl mx-auto px-6 md:px-12 pt-8 pb-24 min-h-screen">
        {/* Header */}
        <div className="mb-10 space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
            Katalog Toples Artisanal
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#2e1505] tracking-tight">
            Pilihan Kue Kering & Jar
          </h1>
          <p className="text-sm md:text-base text-[#51443c] max-w-xl">
            Semua varian diproduksi dalam ukuran toples 250g, 500g, dan jar kedap udara. Tersedia pilihan siap kirim harian maupun pre-order batch.
          </p>

          {/* Filter Pills (rounded-md) */}
          <div className="flex flex-wrap gap-2 pt-4">
            <Link
              href="/cookies"
              className={`px-5 py-2.5 rounded-md text-xs font-bold transition-all ${
                !type
                  ? 'bg-[#6f4627] text-white shadow-md'
                  : 'bg-[#fff1eb] text-[#51443c] hover:bg-[#ffeae0]'
              }`}
            >
              Semua Koleksi ({totalProductsCount})
            </Link>
            <Link
              href="/cookies?type=ready"
              className={`px-5 py-2.5 rounded-md text-xs font-bold transition-all ${
                type === 'ready'
                  ? 'bg-[#166534] text-white shadow-md'
                  : 'bg-[#fff1eb] text-[#51443c] hover:bg-[#ffeae0]'
              }`}
            >
              Ready Stock (Langsung Kirim)
            </Link>
            <Link
              href="/cookies?type=po"
              className={`px-5 py-2.5 rounded-md text-xs font-bold transition-all ${
                type === 'po'
                  ? 'bg-[#764137] text-white shadow-md'
                  : 'bg-[#fff1eb] text-[#51443c] hover:bg-[#ffeae0]'
              }`}
            >
              Pre-Order Batch
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="p-12 text-center bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-2">
            <p className="font-bold text-[#2e1505]">Belum ada produk pada kategori ini.</p>
            <p className="text-xs text-[#83746b]">Silakan cek kembali koleksi lainnya.</p>
          </div>
        ) : (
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
        )}
      </main>

      <Footer />
    </>
  )
}
