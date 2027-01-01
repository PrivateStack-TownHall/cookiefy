'use client'

import React, { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import { useCart } from '@/frontend/context/CartContext'
import { createCheckoutOrder } from '@/app/actions/checkout'
import { formatBatchDate, formatRupiah } from '@/shared/format'

interface BatchOption {
  id: string
  batchDate: string
  maxCapacityUnit: number
  bookedUnitCount: number
  notes: string | null
}

export default function CheckoutClient({ batches }: { batches: BatchOption[] }) {
  const router = useRouter()
  const {
    items,
    subtotal,
    clearCart,
    hasPreOrder,
    isHybrid,
    shippingOption,
    selectedBatchId,
    setSelectedBatchId,
  } = useCart()

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: 'Jakarta Selatan',
    postalCode: '12190',
    courierName: 'GoSend Instant',
    paymentMethod: 'qris',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const poItemsCount = useMemo(() => {
    return items.filter((i) => i.isPreOrder).reduce((sum, i) => sum + i.quantity, 0)
  }, [items])

  const selectedBatch = useMemo(() => {
    if (!selectedBatchId) return null
    return batches.find((b) => b.id === selectedBatchId) ?? null
  }, [batches, selectedBatchId])

  const hasValidSelectedBatch = useMemo(() => {
    if (!hasPreOrder) return true
    if (!selectedBatch) return false
    return selectedBatch.maxCapacityUnit - selectedBatch.bookedUnitCount >= poItemsCount
  }, [hasPreOrder, selectedBatch, poItemsCount])

  const baseShipping = 20000
  const isSplitShipment = isHybrid && shippingOption === 'SPLIT_SHIPMENT'
  const shippingCost = useMemo(() => {
    return isSplitShipment ? baseShipping * 2 : baseShipping
  }, [isSplitShipment])

  const grandTotal = useMemo(() => {
    return subtotal + shippingCost
  }, [subtotal, shippingCost])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.email || !form.address || !form.city || !form.postalCode) {
      setError('Mohon lengkapi seluruh informasi penerima & alamat pengiriman.')
      return
    }

    if (hasPreOrder && !hasValidSelectedBatch) {
      setError('Silakan pilih jadwal batch Pre-Order dengan sisa slot yang mencukupi.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await createCheckoutOrder({
        customerName: form.name,
        customerPhone: form.phone,
        customerEmail: form.email,
        shippingAddress: form.address,
        city: form.city,
        postalCode: form.postalCode,
        courierName: form.courierName,
        shippingOption: isHybrid ? shippingOption : 'SHIP_TOGETHER',
        selectedBatchId: hasPreOrder ? selectedBatchId : null,
        paymentMethod: form.paymentMethod,
        items: items.map((i) => ({
          variantId: i.id,
          quantity: i.quantity,
        })),
      })

      if (res.success && res.trackingToken) {
        clearCart()
        router.push(`/order/tracking/${res.trackingToken}`)
      } else {
        setError(res.error || 'Terjadi kesalahan.')
        setLoading(false)
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat memproses pesanan. Silakan coba kembali.')
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-20 text-center space-y-4">
          <h2 className="text-2xl font-bold text-[#2e1505]">Tidak ada item untuk di-checkout</h2>
          <p className="text-xs text-[#51443c]">Keranjang belanja Anda saat ini kosong.</p>
          <Link
            href="/cookies"
            className="inline-block bg-[#6f4627] text-white px-6 py-3 rounded-md text-xs font-bold"
          >
            Lihat Koleksi Toples
          </Link>
        </main>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />

      <main className="max-w-8xl mx-auto px-6 md:px-12 py-10 md:py-16 min-h-screen">
        <div className="mb-8 space-y-1">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c]">
            Penyelesaian Pesanan
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#2e1505]">
            Checkout & Pembayaran
          </h1>
        </div>

        {error && (
          <div className="p-4 mb-6 rounded-md bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Form: Customer & Delivery Details (rounded-md) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Informasi Kontak */}
            <div className="bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
              <h3 className="font-extrabold text-[#2e1505] text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-[#6f4627] text-white text-xs flex items-center justify-center">1</span>
                Informasi Kontak & Penerima
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-[#51443c] block mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Sarah Wijaya"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full bg-white px-4 py-3 rounded-md border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-2 focus:ring-[#6f4627]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#51443c] block mb-1">
                    Nomor WhatsApp / HP *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="081234567890"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full bg-white px-4 py-3 rounded-md border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-2 focus:ring-[#6f4627]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#51443c] block mb-1">
                    Alamat Email (Untuk Bukti Tagihan & Tracking) *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-white px-4 py-3 rounded-md border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-2 focus:ring-[#6f4627]"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Alamat Pengiriman */}
            <div className="bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
              <h3 className="font-extrabold text-[#2e1505] text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-[#6f4627] text-white text-xs flex items-center justify-center">2</span>
                Alamat Pengiriman Toples
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-[#51443c] block mb-1">
                    Alamat Lengkap & Patokan Rumah *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Jl. Melati No. 12, RT 02/05, Pagar Cokelat, dekat Pos Satpam"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full bg-white p-3 rounded-md border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-2 focus:ring-[#6f4627]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[#51443c] block mb-1">
                      Kota / Kabupaten *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full bg-white px-4 py-2.5 rounded-md border border-[#ffeae0] text-xs text-[#2e1505]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#51443c] block mb-1">
                      Kode Pos *
                    </label>
                    <input
                      type="text"
                      required
                      pattern="\d{5}"
                      title="Kode pos harus 5 digit angka"
                      value={form.postalCode}
                      onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                      className="w-full bg-white px-4 py-2.5 rounded-md border border-[#ffeae0] text-xs text-[#2e1505]"
                    />
                  </div>
                </div>

                {/* Courier selection (rounded-md) */}
                <div>
                  <label className="text-xs font-bold text-[#51443c] block mb-2">
                    Pilih Layanan Kurir:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className={`p-3.5 rounded-md border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      form.courierName === 'GoSend Instant'
                        ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627]'
                        : 'bg-white border-[#ffeae0]'
                    }`}>
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="courier"
                          value="GoSend Instant"
                          checked={form.courierName === 'GoSend Instant'}
                          onChange={(e) => setForm({ ...form, courierName: e.target.value })}
                        />
                        <div>
                          <p className="font-bold text-[#2e1505]">GoSend Instant / Sameday</p>
                          <p className="text-[11px] text-[#83746b]">Khusus dalam kota (cepat tiba)</p>
                        </div>
                      </div>
                    </label>

                    <label className={`p-3.5 rounded-md border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      form.courierName === 'Paxel Fragile Next Day'
                        ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627]'
                        : 'bg-white border-[#ffeae0]'
                    }`}>
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="courier"
                          value="Paxel Fragile Next Day"
                          checked={form.courierName === 'Paxel Fragile Next Day'}
                          onChange={(e) => setForm({ ...form, courierName: e.target.value })}
                        />
                        <div>
                          <p className="font-bold text-[#2e1505]">Paxel Next Day (Fragile)</p>
                          <p className="text-[11px] text-[#83746b]">Antar-kota aman tidak remuk</p>
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Required Pre-Order Batch Selection */}
            {hasPreOrder && (
              <div className="bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
                <h3 className="font-extrabold text-[#2e1505] text-base flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#764137] text-lg">event_available</span>
                  Jadwal Batch Pre-Order * ({poItemsCount} toples PO)
                </h3>

                {batches.length === 0 ? (
                  <p className="text-xs font-semibold text-[#991b1b]">
                    Saat ini tidak ada jadwal batch Pre-Order yang dibuka.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {batches.map((b) => {
                      const remaining = Math.max(0, b.maxCapacityUnit - b.bookedUnitCount)
                      const insufficient = remaining < poItemsCount
                      const isSelected = selectedBatchId === b.id
                      const dateStr = formatBatchDate(b.batchDate)

                      return (
                        <button
                          key={b.id}
                          type="button"
                          disabled={insufficient}
                          onClick={() => setSelectedBatchId(b.id)}
                          className={`text-left p-3.5 rounded-md border transition-all flex items-center justify-between text-xs ${
                            insufficient
                              ? 'bg-[#f5ece7] border-[#ffeae0] opacity-60 cursor-not-allowed'
                              : isSelected
                                ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627] shadow-sm'
                                : 'bg-white border-[#ffeae0] hover:border-[#8b5e3c]'
                          }`}
                        >
                          <div>
                            <p className="font-bold text-[#2e1505]">{dateStr}</p>
                            <p className="text-[11px] text-[#83746b]">{b.notes || 'Batch Reguler'}</p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              insufficient
                                ? 'bg-[#fee2e2] text-[#991b1b]'
                                : 'bg-[#ffdad3] text-[#764137]'
                            }`}
                          >
                            {remaining <= 0
                              ? 'Penuh'
                              : insufficient
                                ? `Sisa ${remaining} (Kurang)`
                                : `Sisa ${remaining} Slot`}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Metode Pembayaran (rounded-md) */}
            <div className="bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
              <h3 className="font-extrabold text-[#2e1505] text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-[#6f4627] text-white text-xs flex items-center justify-center">3</span>
                Metode Pembayaran Otomatis
              </h3>

              <div className="space-y-2">
                <label className={`p-4 rounded-md border cursor-pointer transition-all flex items-center justify-between ${
                  form.paymentMethod === 'qris'
                    ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627]'
                    : 'bg-white border-[#ffeae0]'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="qris"
                      checked={form.paymentMethod === 'qris'}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    />
                    <div>
                      <p className="font-bold text-xs text-[#2e1505]">QRIS Instan (GoPay, OVO, ShopeePay, BCA)</p>
                      <p className="text-[11px] text-[#83746b]">Scan kode QR langsung bayar dengan verifikasi otomatis</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-xl text-[#6f4627]">qr_code_2</span>
                </label>

                <label className={`p-4 rounded-md border cursor-pointer transition-all flex items-center justify-between ${
                  form.paymentMethod === 'bca_va'
                    ? 'bg-white border-[#6f4627] ring-1 ring-[#6f4627]'
                    : 'bg-white border-[#ffeae0]'
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      value="bca_va"
                      checked={form.paymentMethod === 'bca_va'}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    />
                    <div>
                      <p className="font-bold text-xs text-[#2e1505]">BCA Virtual Account</p>
                      <p className="text-[11px] text-[#83746b]">Transfer otomatis via m-BCA / KlikBCA</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-xl text-[#6f4627]">account_balance</span>
                </label>
              </div>
            </div>
          </div>

          {/* Right Summary Card (rounded-md) */}
          <div className="lg:col-span-5 bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-6 sticky top-24">
            <h3 className="font-extrabold text-[#2e1505] text-lg">
              Detail Tagihan
            </h3>

            {/* Items mini list */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs py-2 border-b border-[#ffeae0]">
                  <div>
                    <p className="font-bold text-[#2e1505]">{item.productName}</p>
                    <p className="text-[#83746b] text-[11px]">
                      {item.size} x {item.quantity}
                    </p>
                  </div>
                  <span className="font-extrabold text-[#6f4627]">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-xs pt-2">
              <div className="flex justify-between text-[#51443c]">
                <span>Subtotal Produk</span>
                <span className="font-bold text-[#2e1505]">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#51443c]">
                <span>Biaya Kirim ({form.courierName})</span>
                <span className="font-bold text-[#2e1505]">{formatRupiah(shippingCost)}</span>
              </div>
              {isSplitShipment && (
                <p className="text-[10px] text-[#764137] italic">
                  *2x pengiriman terpisah (Ready Stock + PO Batch)
                </p>
              )}

              <div className="pt-3 border-t border-[#ffeae0] flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-[#2e1505]">Total Bayar</span>
                <span className="font-extrabold text-2xl text-[#6f4627]">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || (hasPreOrder && !hasValidSelectedBatch)}
              className="w-full bg-[#6f4627] text-white py-4 rounded-md font-bold text-sm hover:bg-[#8b5e3c] transition-all shadow-xl shadow-[#6f4627]/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">
                {loading ? 'hourglass_top' : 'lock'}
              </span>
              <span>{loading ? 'Memproses Pesanan...' : 'Bayar Sekarang'}</span>
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </>
  )
}
