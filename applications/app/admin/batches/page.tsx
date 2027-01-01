import React from 'react'
import BatchManagerClient from './BatchManagerClient'
import { prisma } from '@/backend/db/prisma'

export const dynamic = 'force-dynamic'

export default async function AdminBatchesPage() {
  const batches = await prisma.batchSchedule.findMany({
    orderBy: { batchDate: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-[#2e1505] tracking-tight">
          Manajemen Batch & Kuota PO
        </h1>
        <p className="text-xs text-[#51443c] mt-1">
          Atur tanggal jadwal panggang toples dan batasi kuota kapasitas harian agar kualitas selalu segar.
        </p>
      </div>

      <BatchManagerClient
        batches={batches.map((b) => ({
          id: b.id,
          batchDate: b.batchDate.toISOString(),
          maxCapacityUnit: b.maxCapacityUnit,
          bookedUnitCount: b.bookedUnitCount,
          isOpen: b.isOpen,
          notes: b.notes,
        }))}
      />
    </div>
  )
}
