'use client'

import React, { useState, useCallback } from 'react'
import Link from 'next/link'
import { updateVariantStock, toggleProductPreOrder } from '@/app/actions/adminProduct'
import { formatRupiah } from '@/shared/format'

interface Variant {
  id: string
  size: string
  price: number
  stock: number
}

interface ProductData {
  id: string
  name: string
  slug: string
  imageUrl: string
  images?: string[]
  isPreOrder: boolean
  variants: Variant[]
}

export default function ProductsClient({ products }: { products: ProductData[] }) {
  const [loading, setLoading] = useState(false)
  const [editingStockId, setEditingStockId] = useState<string | null>(null)
  const [stockVal, setStockVal] = useState<string>('0')
  const [error, setError] = useState<string | null>(null)

  const handleTogglePO = useCallback(async (productId: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await toggleProductPreOrder(productId)
      if (!res.success) {
        setError(res.error || 'Gagal mengubah tipe penjualan produk.')
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat mengubah tipe produk.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSaveStock = useCallback(async (variantId: string) => {
    const parsedStock = Number(stockVal)
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError('Stok harus berupa bilangan bulat minimal 0.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await updateVariantStock(variantId, parsedStock)
      if (res.success) {
        setEditingStockId(null)
      } else {
        setError(res.error || 'Gagal memperbarui stok varian.')
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat memperbarui stok.')
    } finally {
      setLoading(false)
    }
  }, [stockVal])

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-md bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold border border-[#ba1a1a]/20">
          {error}
        </div>
      )}

      {/* Header bar with Link to New Product Page (rounded-md) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="text-xs text-[#51443c]">
          Total {products.length} produk toples aktif di katalog Cookiefy.
        </p>

        <Link
          href="/admin/products/new"
          className="flex items-center gap-1.5 bg-[#6f4627] text-white px-4 py-2.5 rounded-md text-xs font-bold hover:bg-[#8b5e3c] transition-all shadow-md active:scale-95"
        >
          <span className="material-symbols-outlined text-sm">add_circle</span>
          <span>+ Tambah Produk Baru</span>
        </Link>
      </div>

      {/* Products Table (rounded-md) */}
      <div className="bg-[#fff1eb] rounded-md border border-[#ffeae0] overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#ffeae0] text-[#6f4627]">
            <tr>
              <th className="p-3.5 font-bold">Produk</th>
              <th className="p-3.5 font-bold">Tipe Penjualan</th>
              <th className="p-3.5 font-bold">Varian & Harga</th>
              <th className="p-3.5 font-bold">Stok Ready</th>
              <th className="p-3.5 font-bold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ffeae0]">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-white/60">
                <td className="p-3.5 flex items-center gap-3">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    loading="lazy"
                    decoding="async"
                    className="w-12 h-12 object-cover rounded-md bg-white border border-[#ffeae0]"
                  />
                  <div>
                    <p className="font-extrabold text-[#2e1505]">{p.name}</p>
                    <p className="text-[11px] text-[#83746b]">/{p.slug}</p>
                  </div>
                </td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      p.isPreOrder
                        ? 'bg-[#ffdad3] text-[#764137]'
                        : 'bg-[#dcfce7] text-[#166534]'
                    }`}
                  >
                    {p.isPreOrder ? 'Pre-Order Batch' : 'Ready Stock'}
                  </span>
                </td>
                <td className="p-3.5 space-y-1">
                  {p.variants.map((v) => (
                    <div key={v.id} className="flex items-center gap-2 text-[11px]">
                      <span className="font-semibold text-[#2e1505]">{v.size}:</span>
                      <span className="text-[#6f4627] font-bold">{formatRupiah(v.price)}</span>
                    </div>
                  ))}
                </td>
                <td className="p-3.5 space-y-1">
                  {p.variants.map((v) => (
                    <div key={v.id} className="flex items-center gap-2">
                      <span className="text-[11px] text-[#51443c] w-20">{v.size}:</span>
                      {editingStockId === v.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            step={1}
                            value={stockVal}
                            onChange={(e) => setStockVal(e.target.value)}
                            className="w-16 bg-white px-2 py-0.5 rounded border border-[#6f4627] text-xs font-bold"
                          />
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => handleSaveStock(v.id)}
                            className="px-2 py-0.5 bg-[#6f4627] text-white rounded-md text-[10px] font-bold disabled:opacity-50"
                          >
                            OK
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingStockId(null)}
                            className="px-1.5 py-0.5 text-[#83746b] hover:text-[#2e1505] rounded-md text-[10px] font-bold"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStockId(v.id)
                            setStockVal(String(v.stock))
                            setError(null)
                          }}
                          className="font-bold text-xs text-[#2e1505] hover:underline"
                        >
                          {v.stock} toples
                        </button>
                      )}
                    </div>
                  ))}
                </td>
                <td className="p-3.5 text-center">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleTogglePO(p.id)}
                    className="px-3 py-1 rounded-md text-[10px] font-bold bg-white border border-[#ffeae0] hover:bg-[#ffeae0] transition-colors"
                  >
                    Ubah ke {p.isPreOrder ? 'Ready Stock' : 'PO Batch'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
