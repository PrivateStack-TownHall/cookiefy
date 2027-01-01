import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/frontend/components/Navbar'
import Footer from '@/frontend/components/Footer'
import { prisma } from '@/backend/db/prisma'
import { formatDateTime, formatRupiah } from '@/shared/format'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ token: string }>
}

export default async function OrderTrackingPage({ params }: PageProps) {
  const { token } = await params

  const order = await prisma.order.findUnique({
    where: { trackingToken: token },
    include: {
      items: {
        include: {
          variant: {
            include: { product: true },
          },
        },
      },
      batchSchedule: true,
      statusLogs: {
        orderBy: { createdAt: 'asc' },
      },
      transactions: {
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!order) {
    notFound()
  }

  // Generate WA chat link with prefilled order details
  const waMessage = encodeURIComponent(
    `Halo Cookiefy, saya ingin menanyakan pesanan #${order.orderNumber} atas nama ${order.recipientName}. Total: ${formatRupiah(Number(order.totalAmount))}.`
  )
  const waUrl = `https://wa.me/6281299998888?text=${waMessage}`

  const statusMeta =
    order.status === 'PENDING_PAYMENT'
      ? { bg: 'bg-[#d97706]', icon: 'hourglass_top' }
      : order.status === 'CANCELLED'
        ? { bg: 'bg-[#991b1b]', icon: 'cancel' }
        : order.status === 'OUT_FOR_DELIVERY'
          ? { bg: 'bg-[#6f4627]', icon: 'local_shipping' }
          : order.status === 'IN_PRODUCTION' || order.status === 'PACKING'
            ? { bg: 'bg-[#6f4627]', icon: 'skillet' }
            : { bg: 'bg-[#166534]', icon: 'check' }

  const latestPaymentStatus = order.transactions[0]?.status

  return (
    <>
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-12 md:py-16 min-h-screen space-y-8">
        {/* Status Header (rounded-md) */}
        <div className="bg-[#fff1eb] p-6 md:p-8 rounded-md border border-[#ffeae0] text-center space-y-3">
          <div className={`w-14 h-14 rounded-md ${statusMeta.bg} text-white flex items-center justify-center mx-auto shadow-md`}>
            <span className="material-symbols-outlined text-3xl">{statusMeta.icon}</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-[#8b5e3c] block">
            Pelacakan Status Pesanan Real-Time
          </span>

          <h1 className="text-3xl md:text-4xl font-extrabold text-[#2e1505]">
            Pesanan #{order.orderNumber}
          </h1>

          <p className="text-xs md:text-sm text-[#51443c]">
            Terima kasih, <strong>{order.recipientName}</strong>. Detail pesanan toples Anda telah tercatat dalam sistem Cookiefy.
          </p>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#ffdad3] text-[#764137]">
              Status: {order.status.replace(/_/g, ' ')}
            </span>
            {latestPaymentStatus && (
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  latestPaymentStatus === 'PAID'
                    ? 'bg-[#dcfce7] text-[#166534]'
                    : latestPaymentStatus === 'UNPAID'
                      ? 'bg-[#fef3c7] text-[#92400e]'
                      : 'bg-[#fee2e2] text-[#991b1b]'
                }`}
              >
                Pembayaran: {latestPaymentStatus}
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#51443c] border border-[#ffeae0]">
              Tipe: {order.orderType.replace(/_/g, ' ')}
            </span>
            {order.orderType === 'HYBRID' && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-[#6f4627] border border-[#ffeae0]">
                {order.shippingOption === 'SPLIT_SHIPMENT' ? 'Kirim Terpisah' : 'Kirim Serentak'}
              </span>
            )}
            {order.batchSchedule && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#ffeae0] text-[#6f4627]">
                Jadwal Batch: {formatDateTime(order.batchSchedule.batchDate, true)}
              </span>
            )}
          </div>
        </div>

        {/* Timeline Logistik & Batch (rounded-md) */}
        <div className="bg-[#fff1eb] p-6 md:p-8 rounded-md border border-[#ffeae0] space-y-6">
          <h2 className="font-extrabold text-[#2e1505] text-lg flex items-center gap-2">
            <span className="material-symbols-outlined text-[#6f4627]">timeline</span>
            Riwayat & Perjalanan Pesanan
          </h2>

          <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#ffeae0]">
            {order.statusLogs.map((log) => (
              <div key={log.id} className="relative space-y-1">
                <span className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-[#6f4627] ring-4 ring-white" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs">
                  <span className="font-extrabold text-[#2e1505]">
                    {log.status.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[#83746b] text-[11px]">
                    {formatDateTime(log.createdAt, true)}
                  </span>
                </div>
                {log.notes && (
                  <p className="text-xs text-[#51443c] leading-relaxed">
                    {log.notes}
                  </p>
                )}
              </div>
            ))}
          </div>

          {order.trackingNumber && (
            <div className="p-4 bg-white rounded-md border border-[#ffeae0] flex items-center justify-between text-xs">
              <div>
                <span className="text-[#83746b] block">Nomor Resi ({order.courierName || order.shippingCourier || 'Kurir'}):</span>
                <span className="font-mono font-bold text-sm text-[#2e1505]">{order.trackingNumber}</span>
              </div>
              <span className="material-symbols-outlined text-2xl text-[#166534]">local_shipping</span>
            </div>
          )}
        </div>

        {/* Item Details Card (rounded-md) */}
        <div className="bg-[#fff1eb] p-6 md:p-8 rounded-md border border-[#ffeae0] space-y-4">
          <h2 className="font-extrabold text-[#2e1505] text-lg">
            Item Pesanan
          </h2>

          <div className="divide-y divide-[#ffeae0]">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#2e1505]">{item.variant.product.name}</p>
                  <p className="text-[#83746b]">
                    {item.variant.size} • Qty: {item.quantity}
                  </p>
                </div>
                <span className="font-extrabold text-[#6f4627]">
                  {formatRupiah(Number(item.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#ffeae0] space-y-1.5 text-xs text-[#51443c]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-[#2e1505]">{formatRupiah(Number(order.subtotal))}</span>
            </div>
            <div className="flex justify-between">
              <span>Biaya Kirim</span>
              <span className="font-bold text-[#2e1505]">{formatRupiah(Number(order.shippingCost))}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#6f4627] pt-2 border-t border-[#ffeae0]">
              <span>Total Tagihan</span>
              <span>{formatRupiah(Number(order.totalAmount))}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons (rounded-md) */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-[#166534] text-white text-xs font-bold px-8 py-3.5 rounded-md hover:bg-[#14532d] transition-all shadow-md"
          >
            <span className="material-symbols-outlined text-sm">chat</span>
            <span>Konfirmasi / Tanya via WhatsApp</span>
          </a>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-[#6f4627] text-white text-xs font-bold px-8 py-3.5 rounded-md hover:bg-[#8b5e3c] transition-all shadow-md"
          >
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </main>

      <Footer />
    </>
  )
}
