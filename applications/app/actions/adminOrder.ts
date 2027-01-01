'use server'

import { prisma } from '@/backend/db/prisma'
import { AuthError, requireAdmin } from '@/backend/auth/auth'
import { restoreOrderInventory } from '@/backend/services/orderInventory'
import { OrderStatus } from '@prisma/client'
import { revalidatePath } from 'next/cache'

const VALID_ORDER_STATUSES = new Set<string>(Object.values(OrderStatus))

class AdminOrderError extends Error {}

export async function updateOrderStatus(orderId: string, newStatus: OrderStatus, notes?: string) {
  try {
    const admin = await requireAdmin()
    if (!orderId || !VALID_ORDER_STATUSES.has(newStatus)) {
      return { success: false, error: 'Status atau ID pesanan tidak valid.' }
    }

    const trimmedNotes = notes?.trim()

    const trackingToken = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      })

      if (!existing) {
        throw new AdminOrderError('Pesanan tidak ditemukan.')
      }

      if (existing.status === newStatus) {
        return existing.trackingToken
      }

      if (existing.status === OrderStatus.CANCELLED) {
        throw new AdminOrderError('Pesanan yang sudah dibatalkan tidak dapat diubah kembali.')
      }

      if (existing.status === OrderStatus.COMPLETED && newStatus === OrderStatus.CANCELLED) {
        throw new AdminOrderError('Pesanan yang sudah selesai tidak dapat dibatalkan.')
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          status: newStatus,
          statusLogs: {
            create: {
              status: newStatus,
              notes: trimmedNotes || `Status diubah oleh admin menjadi ${newStatus.replace(/_/g, ' ')}`,
              changedBy: admin.userId,
            },
          },
        },
      })

      if (newStatus === OrderStatus.CANCELLED) {
        await restoreOrderInventory(tx, existing)
      }

      return existing.trackingToken
    })

    revalidatePath('/admin')
    revalidatePath('/admin/orders')
    revalidatePath('/admin/batches')
    revalidatePath('/admin/products')
    revalidatePath('/admin/kitchen-sheet')
    revalidatePath(`/order/tracking/${trackingToken}`)
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError || error instanceof AdminOrderError) {
      return { success: false, error: error.message }
    }
    console.error('Update order status error:', error)
    return { success: false, error: 'Gagal memperbarui status pesanan.' }
  }
}

export async function updateOrderTrackingNumber(orderId: string, trackingNumber: string) {
  try {
    const admin = await requireAdmin()
    const trimmedResi = trackingNumber?.trim()
    if (!orderId || !trimmedResi) {
      return { success: false, error: 'Nomor resi wajib diisi.' }
    }
    if (trimmedResi.length > 100) {
      return { success: false, error: 'Nomor resi terlalu panjang.' }
    }

    const trackingToken = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({ where: { id: orderId } })
      if (!existing) {
        throw new AdminOrderError('Pesanan tidak ditemukan.')
      }

      if (
        existing.status === OrderStatus.CANCELLED ||
        existing.status === OrderStatus.PENDING_PAYMENT ||
        existing.status === OrderStatus.COMPLETED
      ) {
        throw new AdminOrderError(
          'Nomor resi hanya dapat ditambahkan untuk pesanan yang sudah dibayar dan belum selesai/dibatalkan.'
        )
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          trackingNumber: trimmedResi,
          status: OrderStatus.OUT_FOR_DELIVERY,
          statusLogs: {
            create: {
              status: OrderStatus.OUT_FOR_DELIVERY,
              notes: `Paket telah diserahkan ke kurir dengan nomor resi: ${trimmedResi}`,
              changedBy: admin.userId,
            },
          },
        },
      })

      return existing.trackingToken
    })

    revalidatePath('/admin')
    revalidatePath('/admin/orders')
    revalidatePath(`/order/tracking/${trackingToken}`)
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError || error instanceof AdminOrderError) {
      return { success: false, error: error.message }
    }
    console.error('Update tracking number error:', error)
    return { success: false, error: 'Gagal menyimpan nomor resi.' }
  }
}
