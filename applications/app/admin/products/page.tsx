import React from 'react'
import ProductsClient from './ProductsClient'
import { prisma } from '@/backend/db/prisma'

export const dynamic = 'force-dynamic'

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      variants: {
        orderBy: { weightGram: 'asc' },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#2e1505] tracking-tight">
          Katalog Produk & Manajemen Stok
        </h1>
        <p className="text-xs text-[#51443c] mt-1">
          Kelola stok harian toples kue kering dan alihkan status antara Ready Stock atau Pre-Order Batch.
        </p>
      </div>

      <ProductsClient
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          imageUrl: p.imageUrl,
          isPreOrder: p.isPreOrder,
          variants: p.variants.map((v) => ({
            id: v.id,
            size: v.size,
            price: Number(v.price),
            stock: v.stock,
          })),
        }))}
      />
    </div>
  )
}
