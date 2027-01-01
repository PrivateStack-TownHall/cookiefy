'use client'

import React, { useState, useCallback, memo } from 'react'
import Link from 'next/link'
import { updateOrderStatus, updateOrderTrackingNumber } from '@/app/actions/adminOrder'
import { formatDateTime, formatRupiah } from '@/shared/format'
import type { OrderStatus } from '@prisma/client'

interface OrderItem {
  id: string
  name: string
  size: string
  quantity: number
}

interface OrderData {
  id: string
  orderNumber: string
  trackingToken: string
  recipientName: string
  recipientPhone: string
  city: string
  courierName: string | null
  trackingNumber: string | null
  status: OrderStatus
  totalAmount: number
  items: OrderItem[]
  createdAt: string
}

const OrdersClient = memo(function OrdersClient({ orders }: { orders: OrderData[] }) {
  const [loading, setLoading] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<OrderData | null>(null)
  const [resiInput, setResiInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleStatusChange = useCallback(async (orderId: string, status: OrderStatus) => {
    setLoading(true)
    setError(null)
    try {
      const res = await updateOrderStatus(orderId, status)
      if (!res.success) {
        setError(res.error || 'Gagal memperbarui status pesanan.')
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat memperbarui status.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSaveResi = useCallback(async (orderId: string) => {
    const trimmed = resiInput.trim()
    if (!trimmed) {
      setError('Nomor resi wajib diisi.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await updateOrderTrackingNumber(orderId, trimmed)
      if (res.success) {
        setSelectedOrder(null)
        setResiInput('')
      } else {
        setError(res.error || 'Gagal menyimpan nomor resi.')
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat menyimpan nomor resi.')
    } finally {
      setLoading(false)
    }
  }, [resiInput])

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3.5 rounded-md bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold border border-[#ba1a1a]/20">
          {error}
        </div>
      )}

      {/* Resi Modal (rounded-md) */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-md p-6 max-w-md w-full border border-[#ffeae0] shadow-2xl space-y-4">
            <h3 className="font-extrabold text-base text-[#2e1505]">
              Input Nomor Resi Kurir
            </h3>
            <p className="text-xs text-[#51443c]">
              Pesanan #{selectedOrder.orderNumber} ({selectedOrder.courierName || 'Kurir'})
            </p>

            <input
              type="text"
              placeholder="Contoh: GOSEND-12345 / PAXEL-998877"
              value={resiInput}
              onChange={(e) => setResiInput(e.target.value)}
              className="w-full bg-[#fff8f6] p-3 rounded border border-[#ffeae0] text-xs font-mono font-bold text-[#2e1505]"
            />

            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-md text-xs font-bold text-[#83746b] hover:bg-[#ffeae0]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loading || !resiInput.trim()}
                onClick={() => handleSaveResi(selectedOrder.id)}
                className="px-5 py-2 rounded-md text-xs font-bold bg-[#6f4627] text-white hover:bg-[#8b5e3c] disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : 'Simpan & Kirim'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Orders Table (rounded-md) */}
      <div className="bg-[#fff1eb] rounded-md border border-[#ffeae0] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#ffeae0] text-[#6f4627]">
              <tr>
                <th className="p-3.5 font-bold">No. Order</th>
                <th className="p-3.5 font-bold">Waktu</th>
                <th className="p-3.5 font-bold">Penerima & Kota</th>
                <th className="p-3.5 font-bold">Total Toples</th>
                <th className="p-3.5 font-bold">Status Pesanan</th>
                <th className="p-3.5 font-bold">Resi Kurir</th>
                <th className="p-3.5 font-bold text-center">Ubah Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffeae0]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-white/60">
                  <td className="p-3.5 font-mono font-bold text-[#2e1505]">
                    <Link
                      href={`/order/tracking/${o.trackingToken}`}
                      target="_blank"
                      className="hover:underline text-[#6f4627]"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="p-3.5 text-[#83746b]">{formatDateTime(o.createdAt)}</td>
                  <td className="p-3.5">
                    <p className="font-bold text-[#2e1505]">{o.recipientName}</p>
                    <p className="text-[11px] text-[#83746b]">{o.city} • {o.recipientPhone}</p>
                  </td>
                  <td className="p-3.5 text-[#51443c]">
                    {o.items.map((it) => (
                      <div key={it.id} className="text-[11px]">
                        • {it.name} ({it.size}) x{it.quantity}
                      </div>
                    ))}
                    <span className="font-extrabold text-[#6f4627] block mt-1">
                      {formatRupiah(o.totalAmount)}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffdad3] text-[#764137]">
                      {o.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {o.trackingNumber ? (
                      <span className="font-mono font-bold text-[11px] text-[#166534]">
                        {o.trackingNumber}
                      </span>
                    ) : o.status === 'CANCELLED' ||
                      o.status === 'PENDING_PAYMENT' ||
                      o.status === 'COMPLETED' ? (
                      <span className="text-[11px] text-[#83746b]">-</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(o)
                          setResiInput('')
                          setError(null)
                        }}
                        className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-white border border-[#ffeae0] hover:bg-[#ffeae0]"
                      >
                        + Input Resi
                      </button>
                    )}
                  </td>
                  <td className="p-3.5 text-center">
                    <select
                      value={o.status}
                      disabled={loading || o.status === 'CANCELLED'}
                      onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                      className="bg-white px-2 py-1 rounded border border-[#ffeae0] text-[11px] font-bold text-[#2e1505] disabled:opacity-50"
                    >
                      <option value="PENDING_PAYMENT">Menunggu Pembayaran</option>
                      <option value="PAYMENT_VERIFIED">Pembayaran Terverifikasi</option>
                      <option value="IN_PRODUCTION">Sedang Dipanggang (Baking)</option>
                      <option value="PACKING">Packing & Segel Toples</option>
                      <option value="OUT_FOR_DELIVERY">Diserahkan ke Kurir</option>
                      <option value="COMPLETED">Selesai (Completed)</option>
                      <option value="CANCELLED">Batalkan (Cancelled)</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
})

export default OrdersClient
