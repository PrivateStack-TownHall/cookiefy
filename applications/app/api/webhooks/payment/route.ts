import crypto from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/backend/db/prisma'
import { restoreOrderInventory } from '@/backend/services/orderInventory'
import { OrderStatus, PaymentStatus } from '@prisma/client'

function isValidMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string,
  serverKey: string
): boolean {
  const expected = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex')

  const expectedBuf = Buffer.from(expected, 'utf8')
  const receivedBuf = Buffer.from(signatureKey.toLowerCase(), 'utf8')

  if (expectedBuf.length !== receivedBuf.length) {
    return false
  }
  return crypto.timingSafeEqual(expectedBuf, receivedBuf)
}

const PAID_OR_FULFILLED_STATUSES = new Set<OrderStatus>([
  OrderStatus.PAYMENT_VERIFIED,
  OrderStatus.IN_PRODUCTION,
  OrderStatus.PACKING,
  OrderStatus.OUT_FOR_DELIVERY,
  OrderStatus.COMPLETED,
])

export async function POST(req: NextRequest) {
  try {
    const serverKey = process.env.MIDTRANS_SERVER_KEY
    if (!serverKey || serverKey.includes('...')) {
      console.error('MIDTRANS_SERVER_KEY is not configured')
      return NextResponse.json(
        { message: 'Payment webhook is not configured' },
        { status: 503 }
      )
    }

    const payload = await req.json()
    const orderNumber = typeof payload?.order_id === 'string' ? payload.order_id.trim() : ''
    const statusCode =
      payload?.status_code !== undefined && payload?.status_code !== null
        ? String(payload.status_code).trim()
        : ''
    const grossAmount =
      payload?.gross_amount !== undefined && payload?.gross_amount !== null
        ? String(payload.gross_amount).trim()
        : ''
    const signatureKey =
      typeof payload?.signature_key === 'string' ? payload.signature_key.trim() : ''
    const transactionStatus =
      typeof payload?.transaction_status === 'string'
        ? payload.transaction_status.trim().toLowerCase()
        : ''
    const fraudStatus =
      typeof payload?.fraud_status === 'string'
        ? payload.fraud_status.trim().toLowerCase()
        : ''
    const paymentType =
      typeof payload?.payment_type === 'string' ? payload.payment_type.trim() : undefined

    if (!orderNumber || !statusCode || !grossAmount || !signatureKey || !transactionStatus) {
      return NextResponse.json(
        { message: 'Missing required Midtrans notification fields' },
        { status: 400 }
      )
    }

    if (!isValidMidtransSignature(orderNumber, statusCode, grossAmount, signatureKey, serverKey)) {
      return NextResponse.json({ message: 'Invalid signature' }, { status: 401 })
    }

    const parsedGrossAmount = Number(grossAmount)
    if (!Number.isFinite(parsedGrossAmount) || parsedGrossAmount < 0) {
      return NextResponse.json({ message: 'Invalid gross_amount' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        transactions: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    })

    if (!order) {
      return NextResponse.json({ message: 'Order not found' }, { status: 404 })
    }

    if (Math.abs(parsedGrossAmount - Number(order.totalAmount)) > 0.01) {
      console.error('Webhook amount mismatch for order', orderNumber, {
        received: parsedGrossAmount,
        expected: Number(order.totalAmount),
      })
      return NextResponse.json({ message: 'Amount mismatch' }, { status: 400 })
    }

    let targetOrderStatus: OrderStatus | null = null
    let targetPaymentStatus: PaymentStatus | null = null
    let notes = ''

    if (transactionStatus === 'settlement') {
      targetOrderStatus = OrderStatus.PAYMENT_VERIFIED
      targetPaymentStatus = PaymentStatus.PAID
      notes = `Pembayaran sebesar Rp ${Number(order.totalAmount).toLocaleString('id-ID')} berhasil diverifikasi otomatis melalui ${paymentType || 'Midtrans'}`
    } else if (transactionStatus === 'capture') {
      if (fraudStatus === 'accept' || fraudStatus === '') {
        targetOrderStatus = OrderStatus.PAYMENT_VERIFIED
        targetPaymentStatus = PaymentStatus.PAID
        notes = `Pembayaran sebesar Rp ${Number(order.totalAmount).toLocaleString('id-ID')} berhasil diverifikasi otomatis melalui ${paymentType || 'Midtrans'}`
      } else if (fraudStatus === 'challenge') {
        targetOrderStatus = OrderStatus.PENDING_PAYMENT
        targetPaymentStatus = PaymentStatus.UNPAID
        notes = `Pembayaran sedang dalam pemeriksaan keamanan (challenge) oleh ${paymentType || 'Midtrans'}`
      } else if (fraudStatus === 'deny') {
        targetOrderStatus = OrderStatus.CANCELLED
        targetPaymentStatus = PaymentStatus.FAILED
        notes = 'Transaksi pembayaran ditolak oleh sistem keamanan Midtrans'
      } else {
        return NextResponse.json({ message: 'Unsupported fraud_status' }, { status: 400 })
      }
    } else if (transactionStatus === 'pending') {
      targetOrderStatus = OrderStatus.PENDING_PAYMENT
      targetPaymentStatus = PaymentStatus.UNPAID
      notes = `Menunggu pembayaran dari pelanggan via ${paymentType || 'Midtrans'}`
    } else if (transactionStatus === 'expire' || transactionStatus === 'cancel') {
      targetOrderStatus = OrderStatus.CANCELLED
      targetPaymentStatus = PaymentStatus.EXPIRED
      notes =
        transactionStatus === 'expire'
          ? 'Transaksi pembayaran kedaluwarsa'
          : 'Transaksi pembayaran dibatalkan'
    } else if (transactionStatus === 'deny') {
      targetOrderStatus = OrderStatus.CANCELLED
      targetPaymentStatus = PaymentStatus.FAILED
      notes = 'Transaksi pembayaran ditolak'
    } else if (transactionStatus === 'refund' || transactionStatus === 'partial_refund') {
      targetPaymentStatus = PaymentStatus.REFUNDED
      notes =
        transactionStatus === 'partial_refund'
          ? 'Sebagian pembayaran telah dikembalikan (partial refund)'
          : 'Pembayaran telah dikembalikan (refund)'
      targetOrderStatus =
        transactionStatus === 'refund' && order.status === OrderStatus.PAYMENT_VERIFIED
          ? OrderStatus.CANCELLED
          : order.status
    } else {
      return NextResponse.json({ message: 'Unsupported transaction_status' }, { status: 400 })
    }

    const latestTxStatus = order.transactions[0]?.status

    // Penanganan webhook terlambat / duplikat agar tidak menurunkan status pesanan yang sudah dibayar
    if (PAID_OR_FULFILLED_STATUSES.has(order.status) && targetPaymentStatus !== PaymentStatus.REFUNDED) {
      return NextResponse.json({ success: true, ignored: true, message: 'Order already paid' })
    }

    if (order.status === OrderStatus.CANCELLED) {
      if (targetPaymentStatus === PaymentStatus.PAID) {
        await prisma.notification.create({
          data: {
            title: 'Perhatian: Pembayaran Pada Pesanan Batal',
            message: `Pesanan #${order.orderNumber} sudah berstatus CANCELLED namun menerima status PAID. Perlu verifikasi manual/refund.`,
            type: 'ORDER_STATUS',
            linkUrl: '/admin/orders',
          },
        })
      }
      return NextResponse.json({ success: true, ignored: true, message: 'Order already cancelled' })
    }

    if (
      order.status === targetOrderStatus &&
      latestTxStatus === targetPaymentStatus
    ) {
      return NextResponse.json({ success: true, ignored: true, message: 'No status change' })
    }

    await prisma.$transaction(async (tx) => {
      const shouldRestoreInventory =
        targetOrderStatus === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: targetOrderStatus!,
          statusLogs: {
            create: {
              status: targetOrderStatus!,
              notes,
              changedBy: 'SYSTEM_WEBHOOK',
            },
          },
        },
      })

      await tx.transaction.updateMany({
        where: { orderId: order.id },
        data: {
          status: targetPaymentStatus!,
          ...(paymentType ? { paymentType } : {}),
          rawWebhookData: payload,
          ...(targetPaymentStatus === PaymentStatus.PAID ? { paidAt: new Date() } : {}),
        },
      })

      if (shouldRestoreInventory) {
        await restoreOrderInventory(tx, order)
      }

      if (targetPaymentStatus === PaymentStatus.PAID) {
        await tx.notification.create({
          data: {
            title: 'Pembayaran Lunas!',
            message: `Pesanan #${order.orderNumber} senilai Rp ${Number(order.totalAmount).toLocaleString('id-ID')} telah dibayar lunas.`,
            type: 'ORDER_STATUS',
            linkUrl: '/admin/orders',
          },
        })
      } else if (targetPaymentStatus === PaymentStatus.REFUNDED) {
        await tx.notification.create({
          data: {
            title: 'Refund Diproses',
            message: `Transaksi pesanan #${order.orderNumber} menerima pembaruan ${transactionStatus}.`,
            type: 'ORDER_STATUS',
            linkUrl: '/admin/orders',
          },
        })
      }
    })

    return NextResponse.json({ success: true, message: 'Webhook processed' })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}
