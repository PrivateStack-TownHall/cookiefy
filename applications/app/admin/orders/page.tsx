import React from 'react'
import OrdersClient from './OrdersClient'
import { prisma } from '@/backend/db/prisma'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          variant: {
            include: { product: true },
          },
        },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#2e1505] tracking-tight">
          Kelola Pesanan & Resi Pengiriman
        </h1>
        <p className="text-xs text-[#51443c] mt-1">
          Perbarui status pesanan dapur dan kirimkan nomor resi kurir ke timeline pembeli secara live.
        </p>
      </div>

      <OrdersClient
        orders={orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          trackingToken: o.trackingToken,
          recipientName: o.recipientName,
          recipientPhone: o.recipientPhone,
          city: o.city,
          courierName: o.courierName,
          trackingNumber: o.trackingNumber,
          status: o.status,
          totalAmount: Number(o.totalAmount),
          createdAt: o.createdAt.toISOString(),
          items: o.items.map((it) => ({
            id: it.id,
            name: it.variant.product.name,
            size: it.variant.size,
            quantity: it.quantity,
          })),
        }))}
      />
    </div>
  )
}
