import React from 'react'
import { prisma } from '@/backend/db/prisma'
import CheckoutClient from './CheckoutClient'

export const dynamic = 'force-dynamic'

export default async function CheckoutPage() {
  const batches = await prisma.batchSchedule.findMany({
    where: { isOpen: true },
    orderBy: { batchDate: 'asc' },
  })

  return (
    <CheckoutClient
      batches={batches.map((b) => ({
        id: b.id,
        batchDate: b.batchDate.toISOString(),
        maxCapacityUnit: b.maxCapacityUnit,
        bookedUnitCount: b.bookedUnitCount,
        notes: b.notes,
      }))}
    />
  )
}
