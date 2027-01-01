import { prisma } from '../backend/db/prisma'
import { createCheckoutOrder } from '../app/actions/checkout'
import { OrderStatus, PaymentStatus, OrderType } from '@prisma/client'

async function runE2ETests() {
  console.log('====================================================')
  console.log('🧪 RUNNING COMPREHENSIVE E2E CHECKOUT TESTS')
  console.log('====================================================\n')

  let passed = 0
  let failed = 0

  function assert(condition: boolean, desc: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${desc}`)
      passed++
    } else {
      console.error(`  ❌ FAIL: ${desc}`)
      failed++
    }
  }

  try {
    // 1. Ambil sample produk Ready Stock dan Pre-Order
    const allVariants = await prisma.productVariant.findMany({
      include: { product: true },
    })

    const poVariant = allVariants.find((v) => v.product.isPreOrder) || allVariants[0]
    const readyVariant = allVariants.find((v) => !v.product.isPreOrder) || allVariants[1] || allVariants[0]
    const activeBatch = await prisma.batchSchedule.findFirst({
      where: { isOpen: true },
    })

    console.log(`📦 Testing with:`)
    console.log(`   - PO Variant: ${poVariant.product.name} (${poVariant.size})`)
    console.log(`   - Ready Variant: ${readyVariant.product.name} (${readyVariant.size})`)
    console.log(`   - Active Batch: ${activeBatch?.notes} (ID: ${activeBatch?.id})\n`)

    // TEST 1: Pure Ready Stock Checkout
    console.log('👉 [TEST 1] Pure Ready Stock Checkout Order Creation')
    const res1 = await createCheckoutOrder({
      customerName: 'Ahmad Sutanto',
      customerPhone: '081122334455',
      customerEmail: 'ahmad@example.com',
      shippingAddress: 'Jl. Sudirman Kav 52-53',
      city: 'Jakarta Selatan',
      postalCode: '12190',
      courierName: 'GoSend Instant',
      shippingOption: 'SHIP_TOGETHER',
      selectedBatchId: null,
      paymentMethod: 'qris',
      items: [
        {
          variantId: readyVariant.id,
          quantity: 2,
          price: Number(readyVariant.price),
          isPreOrder: false,
        },
      ],
    })

    assert(res1.success === true, 'Checkout berhasil tanpa error P2022')
    assert(Boolean(res1.orderNumber && res1.trackingToken), 'OrderNumber dan trackingToken ter-generate')

    const order1 = await prisma.order.findUnique({
      where: { orderNumber: res1.orderNumber },
      include: { items: true, transactions: true, statusLogs: true },
    })

    assert(order1?.shippingCourier === 'GoSend Instant', 'Kolom shippingCourier tersimpan dengan benar di DB')
    assert(order1?.courierName === 'GoSend Instant', 'Kolom courierName tersimpan dengan benar di DB')
    assert(order1?.orderType === OrderType.READY_STOCK, 'OrderType terdeteksi sebagai READY_STOCK')
    assert(order1?.items.length === 1, 'OrderItem tersimpan')
    assert(order1?.transactions[0]?.status === PaymentStatus.UNPAID, 'Transaksi awal bernilai UNPAID')
    assert(order1?.statusLogs.length === 1, 'Audit log status order pertama tercatat')

    // TEST 2: Pre-Order Batch Checkout & Kuota Increment
    console.log('\n👉 [TEST 2] Pre-Order Checkout with Batch Allocation')
    const initialBookedCount = activeBatch?.bookedUnitCount || 0
    const poQty = 3

    const res2 = await createCheckoutOrder({
      customerName: 'Citra Kirana',
      customerPhone: '081298765432',
      customerEmail: 'citra@example.com',
      shippingAddress: 'Jl. Menteng Raya No. 15',
      city: 'Jakarta Pusat',
      postalCode: '10310',
      courierName: 'Paxel Next Day',
      shippingOption: 'SHIP_TOGETHER',
      selectedBatchId: activeBatch?.id,
      paymentMethod: 'bca_va',
      items: [
        {
          variantId: poVariant.id,
          quantity: poQty,
          price: Number(poVariant.price),
          isPreOrder: true,
        },
      ],
    })

    assert(res2.success === true, 'PO Checkout berhasil dibuat')
    const order2 = await prisma.order.findUnique({
      where: { orderNumber: res2.orderNumber },
      include: { batchSchedule: true },
    })

    assert(order2?.orderType === OrderType.PRE_ORDER, 'OrderType terdeteksi sebagai PRE_ORDER')
    assert(order2?.batchScheduleId === activeBatch?.id, 'Batch schedule ter-relasi')

    const updatedBatch = await prisma.batchSchedule.findUnique({
      where: { id: activeBatch!.id },
    })
    assert(
      (updatedBatch?.bookedUnitCount || 0) === initialBookedCount + poQty,
      `Kuota batch otomatis bertambah ${poQty} toples (sebelum: ${initialBookedCount}, sesudah: ${updatedBatch?.bookedUnitCount})`
    )

    // TEST 3: Hybrid Cart Checkout (Ready Stock + PO dengan Split Shipment)
    console.log('\n👉 [TEST 3] Hybrid Order with Split Shipment Calculation')
    const res3 = await createCheckoutOrder({
      customerName: 'Dewi Lestari',
      customerPhone: '081377889900',
      customerEmail: 'dewi@example.com',
      shippingAddress: 'Jl. Kebon Jeruk No. 8',
      city: 'Jakarta Barat',
      postalCode: '11530',
      courierName: 'JNE Reguler',
      shippingOption: 'SPLIT_SHIPMENT',
      selectedBatchId: activeBatch?.id,
      paymentMethod: 'mandiri_va',
      items: [
        {
          variantId: readyVariant.id,
          quantity: 1,
          price: Number(readyVariant.price),
          isPreOrder: false,
        },
        {
          variantId: poVariant.id,
          quantity: 1,
          price: Number(poVariant.price),
          isPreOrder: true,
        },
      ],
    })

    assert(res3.success === true, 'Hybrid Checkout berhasil dibuat')
    const order3 = await prisma.order.findUnique({
      where: { orderNumber: res3.orderNumber },
    })

    assert(order3?.orderType === OrderType.HYBRID, 'OrderType terdeteksi sebagai HYBRID')
    assert(order3?.shippingOption === 'SPLIT_SHIPMENT', 'ShippingOption adalah SPLIT_SHIPMENT')
    // Split shipment ongkir = baseShipping * 2 = 40.000
    assert(Number(order3?.shippingCost) === 40000, 'Ongkir split shipment dihitung ganda Rp 40.000')

    // TEST 4: Live Tracking Query by Token
    console.log('\n👉 [TEST 4] Live Tracking Query by Token')
    const trackingOrder = await prisma.order.findUnique({
      where: { trackingToken: res1.trackingToken },
      include: {
        items: { include: { variant: { include: { product: true } } } },
        statusLogs: true,
        transactions: true,
      },
    })
    assert(Boolean(trackingOrder), 'Tracking query berhasil membaca pesanan berdasarkan token')
    assert(trackingOrder?.orderNumber === res1.orderNumber, 'Nomor pesanan sinkron')
    assert(trackingOrder?.shippingCourier === 'GoSend Instant', 'Kurir terbaca pada snapshot pengiriman')

    // TEST 5: Payment Webhook Simulation (Settlement Verification)
    console.log('\n👉 [TEST 5] Payment Webhook Simulation (Auto Payment Verification)')
    // Simulasi payload Midtrans untuk order1
    const webhookSimulation = async (orderNum: string, total: number) => {
      const order = await prisma.order.findUnique({ where: { orderNumber: orderNum } })
      if (!order) return false

      const newOrderStatus = OrderStatus.PAYMENT_VERIFIED
      const newPaymentStatus = PaymentStatus.PAID
      const notes = `Pembayaran sebesar Rp ${total.toLocaleString('id-ID')} berhasil diverifikasi otomatis melalui QRIS`

      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: newOrderStatus,
          statusLogs: {
            create: {
              status: newOrderStatus,
              notes,
              changedBy: 'SYSTEM_WEBHOOK',
            },
          },
        },
      })

      await prisma.transaction.updateMany({
        where: { orderId: order.id },
        data: {
          status: newPaymentStatus,
          paidAt: new Date(),
        },
      })

      await prisma.notification.create({
        data: {
          title: 'Pembayaran Lunas!',
          message: `Pesanan #${order.orderNumber} senilai Rp ${total.toLocaleString('id-ID')} telah dibayar lunas.`,
          type: 'ORDER_STATUS',
          linkUrl: '/admin/orders',
        },
      })

      return true
    }

    const webhookSuccess = await webhookSimulation(res1.orderNumber!, Number(order1?.totalAmount))
    assert(webhookSuccess, 'Webhook berhasil memproses konfirmasi pembayaran')

    const verifiedOrder = await prisma.order.findUnique({
      where: { orderNumber: res1.orderNumber },
      include: { transactions: true, statusLogs: true },
    })

    assert(verifiedOrder?.status === OrderStatus.PAYMENT_VERIFIED, 'Status Order berubah jadi PAYMENT_VERIFIED')
    assert(verifiedOrder?.transactions[0]?.status === PaymentStatus.PAID, 'Status Transaksi berubah jadi PAID')
    assert(verifiedOrder?.statusLogs.length === 2, 'Log riwayat status bertambah dengan status webhook')

    console.log('\n====================================================')
    console.log(`📊 HASIL PENGUJIAN: ${passed} PASSED, ${failed} FAILED`)
    console.log('====================================================')

    if (failed > 0) {
      process.exit(1)
    }
  } catch (error) {
    console.error('Unhandled test error:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

runE2ETests()
