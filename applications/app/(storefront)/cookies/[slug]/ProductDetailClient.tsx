'use client'

import React, { useState, useMemo, useCallback, useEffect, useRef, memo } from 'react'
import { useCart } from '@/frontend/context/CartContext'
import { formatBatchDate, formatRupiah } from '@/shared/format'

interface Variant {
  id: string
  size: string
  price: number
  weightGram: number
  stock: number
}

interface Batch {
  id: string
  batchDate: string
  maxCapacityUnit: number
  bookedUnitCount: number
  notes: string | null
}

interface ProductDetailClientProps {
  productId: string
  productName: string
  slug: string
  imageUrl: string
  isPreOrder: boolean
  variants: Variant[]
  batches: Batch[]
}

const ProductDetailClient = memo(function ProductDetailClient({
  productId,
  productName,
  slug,
  imageUrl,
  isPreOrder,
  variants,
  batches,
}: ProductDetailClientProps) {
  const { addItem, selectedBatchId, setSelectedBatchId } = useCart()
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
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
  const maxReadyQty = !isPreOrder && selectedVariant ? selectedVariant.stock : Infinity

  const handleVariantSelect = useCallback(
    (idx: number) => {
      setSelectedVariantIndex(idx)
      const nextVariant = variants[idx]
      if (!isPreOrder && nextVariant) {
        setQuantity((prev) => (nextVariant.stock > 0 ? Math.min(prev, nextVariant.stock) : 1))
      }
    },
    [isPreOrder, variants]
  )

  const handleDecrease = useCallback(() => {
    setQuantity((prev) => Math.max(1, prev - 1))
  }, [])

  const handleIncrease = useCallback(() => {
    setQuantity((prev) => {
      if (!isPreOrder && Number.isFinite(maxReadyQty)) {
        return Math.min(Math.max(1, maxReadyQty), prev + 1)
      }
      return prev + 1
    })
  }, [isPreOrder, maxReadyQty])

  const handleAddToCart = useCallback(() => {
    if (!selectedVariant || isOutOfStock) return

    addItem({
      id: selectedVariant.id,
      productId,
      productName,
      slug,
      imageUrl,
      size: selectedVariant.size,
      price: Number(selectedVariant.price),
      weightGram: selectedVariant.weightGram,
      quantity,
      isPreOrder,
    })

    setAdded(true)
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current)
    addedTimerRef.current = setTimeout(() => setAdded(false), 2000)
  }, [addItem, productId, productName, slug, imageUrl, selectedVariant, quantity, isPreOrder, isOutOfStock])

  return (
    <div className="space-y-6">
      {/* Price display */}
      <div className="flex items-baseline gap-3">
        <span className="text-3xl md:text-4xl font-extrabold text-[#6f4627]">
          {formattedPrice}
        </span>
        <span className="text-xs text-[#83746b]">
          / {selectedVariant?.size || 'Toples'}
        </span>
      </div>

      {/* Toples Variant Selector (rounded-md) */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[#2e1505] uppercase tracking-wider block">
          Pilih Ukuran Toples:
        </label>
        <div className="flex flex-wrap gap-2">
          {variants.map((v, idx) => (
            <button
              key={v.id}
              type="button"
              onClick={() => handleVariantSelect(idx)}
              className={`px-4 py-2.5 rounded-md text-xs font-bold transition-all border ${
                selectedVariantIndex === idx
                  ? 'bg-[#6f4627] text-white border-[#6f4627] shadow-md scale-105'
                  : 'bg-white text-[#51443c] border-[#ffeae0] hover:bg-[#fff1eb]'
              }`}
            >
              <span>{v.size}</span>
              <span className="block text-[10px] font-normal opacity-80">
                {formatRupiah(Number(v.price))}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Pre-Order Batch Schedule Picker (rounded-md) */}
      {isPreOrder && batches.length > 0 && (
        <div className="space-y-2 p-4 bg-[#fff1eb] rounded-md border border-[#ffeae0]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#764137]">
            <span className="material-symbols-outlined text-sm">event_available</span>
            <span>Pilih Jadwal Batch Pengiriman:</span>
          </div>
          <div className="grid grid-cols-1 gap-2 pt-1">
            {batches.map((b) => {
              const dateStr = formatBatchDate(b.batchDate)
              const remaining = Math.max(0, b.maxCapacityUnit - b.bookedUnitCount)
              const isFull = remaining <= 0
              const isSelected = selectedBatchId === b.id

              return (
                <button
                  key={b.id}
                  type="button"
                  disabled={isFull}
                  onClick={() => setSelectedBatchId(b.id)}
                  className={`text-left p-3 rounded-md border transition-all flex items-center justify-between text-xs ${
                    isFull
                      ? 'bg-[#f5ece7] border-[#ffeae0] opacity-60 cursor-not-allowed'
                      : isSelected
                        ? 'bg-white border-[#6f4627] shadow-sm ring-1 ring-[#6f4627]'
                        : 'bg-[#fff8f6] border-[#ffeae0] hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="font-bold text-[#2e1505]">{dateStr}</p>
                    <p className="text-[11px] text-[#83746b]">{b.notes || 'Batch Reguler'}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isFull
                        ? 'bg-[#fee2e2] text-[#991b1b]'
                        : 'bg-[#ffdad3] text-[#764137]'
                    }`}
                  >
                    {isFull ? 'Penuh' : `Sisa ${remaining} toples`}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Ready Stock availability */}
      {!isPreOrder && selectedVariant && (
        <p className={`text-xs font-semibold ${isOutOfStock ? 'text-[#991b1b]' : 'text-[#166534]'}`}>
          {isOutOfStock
            ? 'Stok varian ini sedang habis.'
            : `Stok tersedia: ${selectedVariant.stock} toples`}
        </p>
      )}

      {/* Quantity & Add to Cart button (rounded-md) */}
      <div className="flex items-center gap-4 pt-2">
        <div className="flex items-center bg-[#ffeae0] rounded-md px-3 py-1.5 h-12">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleDecrease}
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#6f4627] hover:bg-[#ffdbc9] transition-colors disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-sm">remove</span>
          </button>
          <span className="w-10 text-center font-bold text-base text-[#2e1505]">
            {quantity}
          </span>
          <button
            type="button"
            disabled={isOutOfStock || (!isPreOrder && quantity >= maxReadyQty)}
            onClick={handleIncrease}
            className="w-8 h-8 rounded-md flex items-center justify-center text-[#6f4627] hover:bg-[#ffdbc9] transition-colors disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-sm">add</span>
          </button>
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className={`flex-1 h-12 rounded-md font-bold text-sm md:text-base transition-all duration-300 shadow-xl flex items-center justify-center gap-2 ${
            isOutOfStock
              ? 'bg-[#d5c3b8] text-[#51443c] cursor-not-allowed shadow-none'
              : added
                ? 'bg-[#166534] text-white'
                : 'bg-[#6f4627] text-white hover:bg-[#8b5e3c] active:scale-95 shadow-[#6f4627]/20'
          }`}
        >
          <span className="material-symbols-outlined">
            {isOutOfStock ? 'block' : added ? 'check_circle' : 'shopping_bag'}
          </span>
          <span>
            {isOutOfStock
              ? 'Stok Habis'
              : added
                ? 'Berhasil Ditambahkan!'
                : 'Tambah ke Keranjang'}
          </span>
        </button>
      </div>

      {/* Shipping notes */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#ffeae0] text-xs text-[#83746b]">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#6f4627] text-sm">local_shipping</span>
          <span>GoSend & Paxel Fragile Safe</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#6f4627] text-sm">lock</span>
          <span>Air-Tight Induction Seal</span>
        </div>
      </div>
    </div>
  )
})

export default ProductDetailClient
