'use server'

import crypto from 'crypto'
import { z } from 'zod'
import { prisma } from '@/backend/db/prisma'
import { revalidatePath } from 'next/cache'
import { OrderType, ShippingOption, OrderStatus, PaymentStatus } from '@prisma/client'

const BASE_SHIPPING_COST = 20000

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter.').max(120),
  customerPhone: z
    .string()
    .trim()
    .min(8, 'Nomor telepon tidak valid.')
    .max(25)
    .regex(/^[0-9+\-\s()]+$/, 'Nomor telepon hanya boleh berisi angka dan simbol +, -, ().'),
  customerEmail: z.string().trim().toLowerCase().email('Format email tidak valid.').max(160),
  shippingAddress: z.string().trim().min(5, 'Alamat pengiriman terlalu singkat.').max(500),
  city: z.string().trim().min(2, 'Kota/Kabupaten wajib diisi.').max(100),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'Kode pos harus terdiri dari 5 digit angka.'),
  courierName: z.string().trim().min(2, 'Pilih layanan kurir.').max(80),
  shippingOption: z.enum(['SHIP_TOGETHER', 'SPLIT_SHIPMENT']),
  selectedBatchId: z.string().trim().min(1).nullable().optional(),
  paymentMethod: z.enum(['qris', 'bca_va', 'mandiri_va']),
  items: z
    .array(
      z.object({
        variantId: z.string().trim().min(1, 'Varian produk tidak valid.'),
        quantity: z.number().int('Jumlah harus bilangan bulat.').positive('Jumlah minimal 1.').max(500),
      })
    )
    .min(1, 'Keranjang belanja kosong.'),
})

class CheckoutValidationError extends Error {}

export interface CheckoutInput {
  customerName: string
  customerPhone: string
  customerEmail: string
  shippingAddress: string
  city: string
  postalCode: string
  courierName: string
  shippingOption: 'SHIP_TOGETHER' | 'SPLIT_SHIPMENT'
  selectedBatchId?: string | null
  paymentMethod: string
  items: Array<{
    variantId: string
    quantity: number
    price?: number
    isPreOrder?: boolean
  }>
}

export async function createCheckoutOrder(data: CheckoutInput) {
  try {
    const parsed = checkoutSchema.safeParse(data)
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]
      return {
        success: false,
        error: firstIssue?.message || 'Data checkout tidak valid.',
      }
    }

    const input = parsed.data

    // Agregasi duplikat variantId agar pengecekan stok & kuota batch akurat
    const quantityByVariant = new Map<string, number>()
    for (const item of input.items) {
      quantityByVariant.set(
        item.variantId,
        (quantityByVariant.get(item.variantId) ?? 0) + item.quantity
      )
    }
    const variantIds = Array.from(quantityByVariant.keys())

    const result = await prisma.$transaction(async (tx) => {
      // 1. Ambil harga & status PO otoritatif dari database (abaikan nilai dari client)
      const dbVariants = await tx.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: true },
      })

      if (dbVariants.length !== variantIds.length) {
        throw new CheckoutValidationError(
          'Salah satu produk di keranjang tidak ditemukan atau sudah tidak tersedia.'
        )
      }

      const normalizedItems = dbVariants.map((variant) => {
        const quantity = quantityByVariant.get(variant.id)!
        const unitPrice = Number(variant.price)
        return {
          variant,
          variantId: variant.id,
          quantity,
          price: unitPrice,
          isPreOrder: variant.product.isPreOrder,
        }
      })

      // 2. Tentukan tipe order & opsi pengiriman efektif
      const hasPO = normalizedItems.some((i) => i.isPreOrder)
      const hasReady = normalizedItems.some((i) => !i.isPreOrder)
      let orderType: OrderType = OrderType.READY_STOCK
      if (hasPO && hasReady) {
        orderType = OrderType.HYBRID
      } else if (hasPO) {
        orderType = OrderType.PRE_ORDER
      }

      const effectiveShippingOption: ShippingOption =
        orderType === OrderType.HYBRID
          ? (input.shippingOption as ShippingOption)
          : ShippingOption.SHIP_TOGETHER

      // 3. Hitung subtotal, ongkir, & total di server
      const subtotal = normalizedItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
      const shippingCost =
        effectiveShippingOption === ShippingOption.SPLIT_SHIPMENT
          ? BASE_SHIPPING_COST * 2
          : BASE_SHIPPING_COST
      const totalAmount = subtotal + shippingCost

      // 4. Validasi & reservasi kuota batch secara atomik untuk item Pre-Order
      let resolvedBatchId: string | null = null
      if (hasPO) {
        if (!input.selectedBatchId) {
          throw new CheckoutValidationError(
            'Silakan pilih jadwal batch pengiriman untuk produk Pre-Order.'
          )
        }

        const poItemsCount = normalizedItems
          .filter((i) => i.isPreOrder)
          .reduce((sum, i) => sum + i.quantity, 0)

        const batch = await tx.batchSchedule.findUnique({
          where: { id: input.selectedBatchId },
        })

        if (!batch) {
          throw new CheckoutValidationError('Jadwal batch Pre-Order tidak ditemukan.')
        }
        if (!batch.isOpen) {
          throw new CheckoutValidationError('Jadwal batch Pre-Order yang dipilih sudah ditutup.')
        }
        if (batch.maxCapacityUnit - batch.bookedUnitCount < poItemsCount) {
          const remaining = Math.max(0, batch.maxCapacityUnit - batch.bookedUnitCount)
          throw new CheckoutValidationError(
            `Sisa kuota batch tidak mencukupi (sisa ${remaining} toples, dibutuhkan ${poItemsCount}).`
          )
        }

        const reservedBatch = await tx.batchSchedule.updateMany({
          where: {
            id: batch.id,
            isOpen: true,
            bookedUnitCount: { lte: batch.maxCapacityUnit - poItemsCount },
          },
          data: {
            bookedUnitCount: { increment: poItemsCount },
          },
        })

        if (reservedBatch.count === 0) {
          throw new CheckoutValidationError(
            'Kuota batch baru saja penuh atau ditutup. Silakan pilih jadwal batch lain.'
          )
        }

        resolvedBatchId = batch.id
      }

      // 5. Kurangi stok secara atomik untuk item Ready Stock
      for (const item of normalizedItems) {
        if (item.isPreOrder) continue

        const updatedStock = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        })

        if (updatedStock.count === 0) {
          throw new CheckoutValidationError(
            `Stok "${item.variant.product.name} (${item.variant.size})" tidak mencukupi (tersisa ${item.variant.stock} toples).`
          )
        }
      }

      // 6. Generate Order Number & Tracking Token kriptografis
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
      const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase()
      const orderNumber = `CKF-${dateStr}-${randomHex}`
      const trackingToken = `tr_${crypto.randomBytes(16).toString('hex')}`

      // 7. Cari user Member jika email cocok
      const existingUser = await tx.user.findUnique({
        where: { email: input.customerEmail },
        select: { id: true },
      })

      // 8. Buat Order dengan snapshot harga & penerima
      const order = await tx.order.create({
        data: {
          orderNumber,
          trackingToken,
          userId: existingUser ? existingUser.id : null,
          recipientName: input.customerName,
          recipientPhone: input.customerPhone,
          recipientEmail: input.customerEmail,
          shippingAddress: input.shippingAddress,
          city: input.city,
          postalCode: input.postalCode,
          courierName: input.courierName,
          shippingCourier: input.courierName,
          orderType,
          shippingOption: effectiveShippingOption,
          batchScheduleId: resolvedBatchId,
          status: OrderStatus.PENDING_PAYMENT,
          subtotal,
          shippingCost,
          totalAmount,
          items: {
            create: normalizedItems.map((i) => ({
              variantId: i.variantId,
              quantity: i.quantity,
              price: i.price,
              isPreOrder: i.isPreOrder,
            })),
          },
          transactions: {
            create: [
              {
                gateway: 'midtrans',
                gatewayRefId: `MID-${orderNumber}`,
                paymentType: input.paymentMethod,
                amount: totalAmount,
                status: PaymentStatus.UNPAID,
              },
            ],
          },
          statusLogs: {
            create: [
              {
                status: OrderStatus.PENDING_PAYMENT,
                notes: `Menunggu pembayaran melalui ${input.paymentMethod.toUpperCase()}`,
                changedBy: 'SYSTEM',
              },
            ],
          },
        },
      })

      // 9. Buat notifikasi admin
      await tx.notification.create({
        data: {
          title: 'Pesanan Masuk Baru',
          message: `Pesanan #${order.orderNumber} senilai Rp ${totalAmount.toLocaleString('id-ID')} masuk dari ${input.customerName}`,
          type: 'ORDER_NEW',
          linkUrl: '/admin/orders',
        },
      })

      return {
        orderNumber: order.orderNumber,
        trackingToken: order.trackingToken,
      }
    })

    try {
      revalidatePath('/')
      revalidatePath('/cookies')
      revalidatePath('/admin')
      revalidatePath('/admin/orders')
      revalidatePath('/admin/batches')
      revalidatePath('/admin/products')
      revalidatePath('/admin/kitchen-sheet')
    } catch {
      // Abaikan jika dipanggil di luar konteks request Next.js (mis. script CLI test)
    }

    return {
      success: true,
      orderNumber: result.orderNumber,
      trackingToken: result.trackingToken,
    }
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return { success: false, error: error.message }
    }
    console.error('Checkout error:', error)
    return { success: false, error: 'Gagal membuat pesanan. Silakan coba kembali.' }
  }
}
