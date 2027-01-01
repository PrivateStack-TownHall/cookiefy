'use server'

import { prisma } from '@/backend/db/prisma'
import { AuthError, requireAdmin } from '@/backend/auth/auth'
import { revalidatePath } from 'next/cache'

export async function createBatch(formData: FormData) {
  try {
    await requireAdmin()
    const batchDateRaw = formData.get('batchDate')
    const maxCapacityRaw = formData.get('maxCapacity')
    const notesRaw = formData.get('notes')

    const batchDateStr = typeof batchDateRaw === 'string' ? batchDateRaw.trim() : ''
    const maxCapacity = typeof maxCapacityRaw === 'string' ? Number(maxCapacityRaw) : NaN
    const notes = typeof notesRaw === 'string' ? notesRaw.trim() : ''

    if (!batchDateStr) {
      return { success: false, error: 'Tanggal batch harus diisi.' }
    }

    const batchDate = new Date(batchDateStr)
    if (Number.isNaN(batchDate.getTime())) {
      return { success: false, error: 'Format tanggal batch tidak valid.' }
    }

    if (!Number.isInteger(maxCapacity) || maxCapacity <= 0) {
      return { success: false, error: 'Maksimum kuota harus berupa bilangan bulat lebih dari 0.' }
    }

    await prisma.batchSchedule.create({
      data: {
        batchDate,
        maxCapacityUnit: maxCapacity,
        notes: notes || null,
        isOpen: true,
      },
    })

    revalidatePath('/admin/batches')
    revalidatePath('/admin/kitchen-sheet')
    revalidatePath('/checkout')
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message }
    }
    console.error('Create batch error:', error)
    return { success: false, error: 'Gagal membuat jadwal batch.' }
  }
}

export async function toggleBatchStatus(batchId: string) {
  try {
    await requireAdmin()
    if (!batchId || !batchId.trim()) {
      return { success: false, error: 'ID batch tidak valid.' }
    }

    await prisma.$transaction(async (tx) => {
      const existing = await tx.batchSchedule.findUnique({ where: { id: batchId } })
      if (!existing) {
        throw new Error('BATCH_NOT_FOUND')
      }
      await tx.batchSchedule.update({
        where: { id: batchId },
        data: { isOpen: !existing.isOpen },
      })
    })

    revalidatePath('/admin/batches')
    revalidatePath('/checkout')
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message }
    }
    if (error instanceof Error && error.message === 'BATCH_NOT_FOUND') {
      return { success: false, error: 'Jadwal batch tidak ditemukan.' }
    }
    console.error('Toggle batch status error:', error)
    return { success: false, error: 'Gagal mengubah status batch.' }
  }
}
