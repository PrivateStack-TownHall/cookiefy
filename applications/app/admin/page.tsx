import React from 'react'
import Link from 'next/link'
import { prisma } from '@/backend/db/prisma'
import { formatDateTime, formatRupiah } from '@/shared/format'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const [orders, totalOrdersCount, pendingOrdersCount, batches, notifications] =
    await Promise.all([
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count(),
      prisma.order.count({
        where: { status: 'PENDING_PAYMENT' },
      }),
      prisma.batchSchedule.findMany({
        where: { isOpen: true },
        orderBy: { batchDate: 'asc' },
      }),
      prisma.notification.findMany({
        take: 4,
        orderBy: { createdAt: 'desc' },
      }),
    ])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[#2e1505] tracking-tight">
          Dashboard Manajemen Cookiefy
        </h1>
        <p className="text-xs text-[#51443c] mt-1">
          Pantau status produksi batch kue kering, penjualan toples, dan pesanan masuk harian.
        </p>
      </div>

      {/* KPI Cards (rounded-md) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b5e3c]">
            Total Pesanan
          </span>
          <p className="text-2xl font-extrabold text-[#2e1505]">{totalOrdersCount}</p>
          <span className="text-[11px] text-[#166534] font-semibold">Tercatat di Database</span>
        </div>

        <div className="p-5 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#764137]">
            Menunggu Pembayaran
          </span>
          <p className="text-2xl font-extrabold text-[#764137]">{pendingOrdersCount}</p>
          <span className="text-[11px] text-[#83746b]">Perlu tindak lanjut / webhook</span>
        </div>

        <div className="p-5 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6f4627]">
            Batch PO Aktif
          </span>
          <p className="text-2xl font-extrabold text-[#6f4627]">{batches.length}</p>
          <span className="text-[11px] text-[#83746b]">Slot kalender terbuka</span>
        </div>

        <div className="p-5 bg-[#fff1eb] rounded-md border border-[#ffeae0] space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b5e3c]">
            Lembar Rekap Dapur
          </span>
          <Link
            href="/admin/kitchen-sheet"
            className="inline-block text-xs font-bold text-[#6f4627] hover:underline pt-1"
          >
            Buka Kitchen Baking Sheet →
          </Link>
        </div>
      </div>

      {/* Grid: Recent Orders & Notifications (rounded-md) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Recent Orders (rounded-md) */}
        <div className="lg:col-span-8 bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-[#2e1505] text-base">
              Pesanan Terbaru
            </h3>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#6f4627] hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[#83746b] border-b border-[#ffeae0]">
                <tr>
                  <th className="py-2.5 font-bold">No. Order</th>
                  <th className="py-2.5 font-bold">Penerima</th>
                  <th className="py-2.5 font-bold">Status</th>
                  <th className="py-2.5 font-bold">Total</th>
                  <th className="py-2.5 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ffeae0]">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/50">
                    <td className="py-3 font-mono font-bold text-[#2e1505]">
                      {o.orderNumber}
                    </td>
                    <td className="py-3 text-[#51443c]">{o.recipientName}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ffdad3] text-[#764137]">
                        {o.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 font-extrabold text-[#6f4627]">
                      {formatRupiah(Number(o.totalAmount))}
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/order/tracking/${o.trackingToken}`}
                        target="_blank"
                        className="text-xs text-[#6f4627] hover:underline font-semibold"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notifications (rounded-md) */}
        <div className="lg:col-span-4 bg-[#fff1eb] p-6 rounded-md border border-[#ffeae0] space-y-4">
          <h3 className="font-extrabold text-[#2e1505] text-base flex items-center gap-2">
            <span className="material-symbols-outlined text-[#6f4627] text-lg">notifications</span>
            Notifikasi Sistem
          </h3>

          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="p-3 bg-white rounded-md border border-[#ffeae0] space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[#2e1505]">{n.title}</span>
                  <span className="text-[10px] text-[#83746b]">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="text-[11px] text-[#51443c]">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
