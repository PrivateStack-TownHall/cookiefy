'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import { useCart } from '@/frontend/context/CartContext'
import { formatRupiah } from '@/shared/format'

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    subtotal,
    totalCount,
    isHybrid,
    shippingOption,
    setShippingOption,
  } = useCart()

  // Base shipping cost simulation: Rp 20.000 (Local GoSend / Paxel Flat)
  const baseShippingCost = 20000
  const isSplitShipment = isHybrid && shippingOption === 'SPLIT_SHIPMENT'
  const estimatedShippingCost = useMemo(() => {
    return isSplitShipment ? baseShippingCost * 2 : baseShippingCost
  }, [isSplitShipment, baseShippingCost])

  const grandTotal = useMemo(() => {
    return subtotal + estimatedShippingCost
  }, [subtotal, estimatedShippingCost])

  return (
    <>
      <Navbar />

      <main className="max-w-8xl mx-auto px-6 md:px-12 py-10 md:py-16 min-h-screen">
        <header className="mb-10 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
            Keranjang Belanja
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#2e1505] tracking-tight">
            Batch Pesanan Anda ({totalCount})
          </h1>
          <p className="text-sm md:text-base text-[#51443c]">
            Kue kering berkualitas tinggi disegel rapat dalam toples untuk menjaga kerenyahan maksimal.
          </p>
        </header>

        {items.length === 0 ? (
          <div className="text-center py-24 bg-[#fff1eb] rounded-md border border-[#ffeae0] max-w-2xl mx-auto space-y-4">
            <span className="material-symbols-outlined text-6xl text-[#8b5e3c]">
              shopping_bag
            </span>
            <h2 className="text-2xl font-bold text-[#2e1505]">
              Keranjang Belanja Anda Kosong
            </h2>
            <p className="text-sm text-[#51443c] max-w-md mx-auto">
              Anda belum memilih toples kue kering lezat kami. Jelajahi katalog dan temukan rasa favorit Anda.
            </p>
            <div className="pt-2">
              <Link
                href="/cookies"
                className="inline-flex items-center gap-2 bg-[#6f4627] text-white text-sm font-bold px-8 py-3.5 rounded-md hover:bg-[#8b5e3c] transition-all shadow-md"
              >
                <span>Lihat Koleksi Toples</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-6">
              {/* Hybrid Cart Notice (Ready Stock + PO) */}
              {isHybrid && (
                <div className="p-5 bg-[#ffdad3]/60 border border-[#ffdad3] rounded-md space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#764137]">
                    <span className="material-symbols-outlined text-lg">alt_route</span>
                    <span>Keranjang Anda berisi produk Ready Stock & Pre-Order!</span>
                  </div>
                  <p className="text-xs text-[#51443c] leading-relaxed">
                    Pilih preferensi pengiriman Anda di bawah ini:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setShippingOption('SHIP_TOGETHER')}
                      className={`p-3.5 rounded-md text-left border transition-all text-xs ${
                        shippingOption === 'SHIP_TOGETHER'
                          ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627] shadow-sm'
                          : 'bg-[#fff8f6] border-[#ffeae0] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#2e1505]">Kirim Serentak</span>
                        <span className="font-bold text-[#166534]">1x Ongkir</span>
                      </div>
                      <p className="text-[11px] text-[#83746b]">
                        Semua toples dikirim bersamaan mengikuti tanggal batch PO selesai dipanggang.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingOption('SPLIT_SHIPMENT')}
                      className={`p-3.5 rounded-md text-left border transition-all text-xs ${
                        shippingOption === 'SPLIT_SHIPMENT'
                          ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627] shadow-sm'
                          : 'bg-[#fff8f6] border-[#ffeae0] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[#2e1505]">Kirim Terpisah</span>
                        <span className="font-bold text-[#764137]">2x Ongkir</span>
                      </div>
                      <p className="text-[11px] text-[#83746b]">
                        Ready stock langsung dikirim hari ini/besok, produk PO dikirim saat tanggal batch.
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* Items Card (rounded-md) */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 bg-[#fff1eb] rounded-md border border-[#ffeae0] flex flex-col sm:flex-row items-center gap-5 transition-shadow hover:shadow-md"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      loading="lazy"
                      decoding="async"
                      className="w-24 h-24 object-cover rounded-md bg-white border border-[#ffeae0]"
                    />

                    <div className="flex-grow space-y-1 text-center sm:text-left">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <h3 className="font-bold text-[#2e1505] text-base">
                          {item.productName}
                        </h3>
                        <span className="font-extrabold text-[#6f4627] text-base">
                          {formatRupiah(item.price * item.quantity)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs">
                        <span className="bg-white px-2.5 py-0.5 rounded-md font-semibold text-[#51443c] border border-[#ffeae0]">
                          {item.size}
                        </span>
                        {item.isPreOrder ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#ffdad3] text-[#764137]">
                            PO Batch
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#166534]">
                            Ready Stock
                          </span>
                        )}
                        <span className="text-[#83746b]">
                          @{formatRupiah(item.price)}
                        </span>
                      </div>
                    </div>

                    {/* Quantity & Delete (rounded-md) */}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center bg-white rounded-md px-2 py-1 border border-[#ffeae0]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-[#6f4627] hover:bg-[#ffeae0]"
                        >
                          <span className="material-symbols-outlined text-xs">remove</span>
                        </button>
                        <span className="w-8 text-center font-bold text-xs text-[#2e1505]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-[#6f4627] hover:bg-[#ffeae0]"
                        >
                          <span className="material-symbols-outlined text-xs">add</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-[#83746b] hover:text-[#ba1a1a] transition-colors rounded-md hover:bg-white"
                        title="Hapus item"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Sidebar (rounded-md) */}
            <div className="lg:col-span-4 bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-6 sticky top-24">
              <h3 className="font-extrabold text-[#2e1505] text-lg">
                Ringkasan Pesanan
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-[#51443c]">
                  <span>Subtotal Produk</span>
                  <span className="font-bold text-[#2e1505]">{formatRupiah(subtotal)}</span>
                </div>

                <div className="flex justify-between text-[#51443c]">
                  <span>Estimasi Ongkir</span>
                  <span className="font-bold text-[#2e1505]">
                    {formatRupiah(estimatedShippingCost)}
                  </span>
                </div>

                {isSplitShipment && (
                  <p className="text-[10px] text-[#764137] italic">
                    *2x pengiriman terpisah (Ready Stock + PO Batch)
                  </p>
                )}

                <div className="pt-3 border-t border-[#ffeae0] flex justify-between items-baseline">
                  <span className="font-extrabold text-[#2e1505] text-sm">Total Tagihan</span>
                  <span className="font-extrabold text-[#6f4627] text-xl">
                    {formatRupiah(grandTotal)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="w-full bg-[#6f4627] text-white py-4 rounded-md font-bold text-sm text-center block hover:bg-[#8b5e3c] transition-all shadow-lg shadow-[#6f4627]/20 active:scale-95"
              >
                Lanjut ke Checkout
              </Link>

              <div className="text-[11px] text-[#83746b] space-y-1.5 text-center">
                <p className="flex items-center justify-center gap-1">
                  <span className="material-symbols-outlined text-xs text-[#166534]">verified_user</span>
                  Pembayaran Aman via Midtrans QRIS & Virtual Account
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  )
}
