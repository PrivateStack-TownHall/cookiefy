'use client'

import React, { useState, useMemo, useCallback, useEffect, useRef, memo } from 'react'
import Link from 'next/link'
import { useCart } from '@/frontend/context/CartContext'
import { formatRupiah } from '@/shared/format'

interface Variant {
  id: string
  size: string
  price: number
  weightGram: number
  stock: number
}

interface ProductCardProps {
  id: string
  slug: string
  name: string
  description: string
  imageUrl: string
  isPreOrder: boolean
  variants: Variant[]
}

const HomeProductCard = memo(function HomeProductCard({
  id,
  slug,
  name,
  description,
  imageUrl,
  isPreOrder,
  variants,
}: ProductCardProps) {
  const { addItem } = useCart()
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0)
  const [added, setAdded] = useState(false)
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    }
  }, [])

  const selectedVariant = useMemo(() => {
    return variants[selectedVariantIndex] || variants[0]
  }, [variants, selectedVariantIndex])

  const formattedPrice = useMemo(() => {
    if (!selectedVariant) return '-'
    return formatRupiah(Number(selectedVariant.price))
  }, [selectedVariant])

  const isOutOfStock = !isPreOrder && (!selectedVariant || selectedVariant.stock <= 0)

  const handleAddToCart = useCallback(() => {
    if (!selectedVariant || isOutOfStock) return

    addItem({
      id: selectedVariant.id,
      productId: id,
      productName: name,
      slug,
      imageUrl,
      size: selectedVariant.size,
      price: Number(selectedVariant.price),
      weightGram: selectedVariant.weightGram,
      quantity: 1,
      isPreOrder,
    })

    setAdded(true)
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    addedTimerRef.current = setTimeout(() => setAdded(false), 1500)
  }, [addItem, id, name, slug, imageUrl, selectedVariant, isPreOrder, isOutOfStock])

  return (
    <div className="group relative bg-[#fff1eb] p-6 rounded-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between border border-[#ffeae0]">
      {/* Badge Pre-Order / Ready Stock (Badges stay rounded-full) */}
      <div className="flex justify-between items-center mb-4">
        {isPreOrder ? (
          <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#ffdad3] text-[#764137]">
            Pre-Order Batch
          </span>
        ) : (
          <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#dcfce7] text-[#166534]">
            Ready Stock
          </span>
        )}
        <span className="text-xs text-[#83746b] font-medium flex items-center gap-1">
          <span className="material-symbols-outlined text-xs text-[#6f4627]">verified</span>
          Wijsman Butter
        </span>
      </div>

      {/* Product Image (rounded-md, Lazy Loading) */}
      <Link href={`/cookies/${slug}`} className="block relative h-48 w-full mb-4 overflow-hidden rounded-md bg-[#ffeae0]">
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>

      {/* Info & Variants */}
      <div className="space-y-2 flex-grow">
        <Link href={`/cookies/${slug}`}>
          <h3 className="font-extrabold text-lg text-[#2e1505] hover:text-[#6f4627] transition-colors line-clamp-1">
            {name}
          </h3>
        </Link>
        <p className="text-xs text-[#51443c] line-clamp-2 leading-relaxed">
          {description}
        </p>

        {/* Variant Size Selector (rounded-md) */}
        {variants.length > 1 && (
          <div className="pt-2 flex flex-wrap gap-1.5">
            {variants.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVariantIndex(idx)}
                className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                  selectedVariantIndex === idx
                    ? 'bg-[#6f4627] text-white shadow-sm'
                    : 'bg-[#ffeae0] text-[#6d6354] hover:bg-[#ffdbc9]'
                }`}
              >
                {v.size}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Price & Action Button (rounded-md) */}
      <div className="pt-5 mt-4 border-t border-[#ffeae0] flex items-center justify-between">
        <div>
          <span className="text-xs text-[#83746b] block">Harga:</span>
          <span className="text-lg font-extrabold text-[#6f4627]">
            {formattedPrice}
          </span>
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className={`px-4 py-2.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
            isOutOfStock
              ? 'bg-[#d5c3b8] text-[#51443c] cursor-not-allowed shadow-none'
              : added
                ? 'bg-[#166534] text-white scale-105'
                : 'bg-[#6f4627] text-white hover:bg-[#8b5e3c] active:scale-95'
          }`}
        >
          <span className="material-symbols-outlined text-sm">
            {isOutOfStock ? 'block' : added ? 'check' : 'add_shopping_cart'}
          </span>
          <span>{isOutOfStock ? 'Habis' : added ? 'Ditambahkan!' : 'Beli'}</span>
        </button>
      </div>
    </div>
  )
})

export default HomeProductCard
