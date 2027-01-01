import React from 'react'
import KitchenSheetClient from './KitchenSheetClient'
import { prisma } from '@/backend/db/prisma'

export const dynamic = 'force-dynamic'

export default async function KitchenSheetPage() {
  const batches = await prisma.batchSchedule.findMany({
    orderBy: { batchDate: 'asc' },
    include: {
      orders: {
        include: {
          items: {
            include: {
              variant: {
                include: { product: true },
              },
            },
          },
        },
      },
    },
  })

  // Format and aggregate items per batch
  const batchesData = batches.map((batch) => {
    const variantMap = new Map<string, { productName: string; size: string; quantity: number }>()
    let unpaidOrdersCount = 0

    for (const order of batch.orders) {
      if (order.status === 'CANCELLED') continue
      if (order.status === 'PENDING_PAYMENT') unpaidOrdersCount++

      for (const item of order.items) {
        // Ready-stock items on SPLIT_SHIPMENT are dispatched immediately, not bundled with the batch
        if (!item.isPreOrder && order.shippingOption === 'SPLIT_SHIPMENT') {
          continue
        }
        const vId = item.variantId
        const existing = variantMap.get(vId)
        if (existing) {
          existing.quantity += item.quantity
        } else {
          variantMap.set(vId, {
            productName: item.variant.product.name,
            size: item.variant.size,
            quantity: item.quantity,
          })
        }
      }
    }

    const summary = Array.from(variantMap.entries()).map(([variantId, val]) => ({
      variantId,
      productName: val.productName,
      size: val.size,
      quantity: val.quantity,
    }))

    return {
      id: batch.id,
      batchDate: batch.batchDate.toISOString(),
      notes: batch.notes,
      maxCapacityUnit: batch.maxCapacityUnit,
      bookedUnitCount: batch.bookedUnitCount,
      unpaidOrdersCount,
      summary,
    }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#2e1505] tracking-tight">
          Kitchen Baking Sheet (Rekap Dapur)
        </h1>
        <p className="text-xs text-[#51443c] mt-1">
          Rekap otomatis jumlah toples kue kering per varian untuk tiap jadwal batch produksi.
        </p>
      </div>

      <KitchenSheetClient batches={batchesData} />
    </div>
  )
}
