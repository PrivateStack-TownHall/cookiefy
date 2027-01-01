import { PrismaClient, Role, OrderType, ShippingOption, OrderStatus, PaymentStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Memulai proses seeding Cookiefy database...')

  // 1. Bersihkan data lama jika ada (urutan penghapusan sesuai relasi foreign key)
  await prisma.review.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.orderStatusLog.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.batchSchedule.deleteMany()
  await prisma.productVariant.deleteMany()
  await prisma.product.deleteMany()
  await prisma.address.deleteMany()
  await prisma.user.deleteMany()

  // 2. Buat Pengguna Awal (Admin & Member)
  const hashedAdminPassword = await bcrypt.hash('123', 10)
  const hashedMemberPassword = await bcrypt.hash('123', 10)

  const admin = await prisma.user.create({
    data: {
      email: 'admin@cookiefy.com',
      passwordHash: hashedAdminPassword,
      name: 'Admin Cookiefy',
      phone: '081299998888',
      role: Role.ADMIN,
    },
  })

  const member = await prisma.user.create({
    data: {
      email: 'member@cookiefy.com',
      passwordHash: hashedMemberPassword,
      name: 'Sarah Wijaya',
      phone: '081312345678',
      role: Role.MEMBER,
      addresses: {
        create: [
          {
            label: 'Rumah',
            recipientName: 'Sarah Wijaya',
            phone: '081312345678',
            streetAddress: 'Jl. Senopati No. 42, Kebayoran Baru',
            district: 'Kebayoran Baru',
            city: 'Jakarta Selatan',
            province: 'DKI Jakarta',
            postalCode: '12190',
            notes: 'Pagar hitam, sebelah kafe kopi',
            isDefault: true,
          },
          {
            label: 'Kantor',
            recipientName: 'Sarah Wijaya (Div. Marketing)',
            phone: '081312345678',
            streetAddress: 'Sudirman Central Business District (SCBD) Tower B Lt. 15',
            district: 'Kebon Kelapa',
            city: 'Jakarta Selatan',
            province: 'DKI Jakarta',
            postalCode: '12190',
            notes: 'Titip di resepsionis lobi utama',
            isDefault: false,
          },
        ],
      },
    },
  })

  console.log('✅ Users & Addresses berhasil di-seed.')

  // 3. Buat Jadwal Batch PO (Batch Schedules)
  const today = new Date()
  
  // Batch 1: 3 hari dari sekarang
  const batch1Date = new Date(today)
  batch1Date.setDate(today.getDate() + 3)
  batch1Date.setHours(9, 0, 0, 0)

  // Batch 2: 7 hari dari sekarang
  const batch2Date = new Date(today)
  batch2Date.setDate(today.getDate() + 7)
  batch2Date.setHours(9, 0, 0, 0)

  // Batch 3: 14 hari dari sekarang
  const batch3Date = new Date(today)
  batch3Date.setDate(today.getDate() + 14)
  batch3Date.setHours(9, 0, 0, 0)

  const batch1 = await prisma.batchSchedule.create({
    data: {
      batchDate: batch1Date,
      maxCapacityUnit: 80,
      bookedUnitCount: 18,
      isOpen: true,
      notes: 'Batch Reguler Tengah Minggu (Fresh Dispatch)',
    },
  })

  await prisma.batchSchedule.create({
    data: {
      batchDate: batch2Date,
      maxCapacityUnit: 100,
      bookedUnitCount: 42,
      isOpen: true,
      notes: 'Batch Spesial Akhir Pekan (Weekend Baking)',
    },
  })

  await prisma.batchSchedule.create({
    data: {
      batchDate: batch3Date,
      maxCapacityUnit: 150,
      bookedUnitCount: 0,
      isOpen: true,
      notes: 'Batch Festive Hampers & Toples Lebaran',
    },
  })

  console.log('✅ Batch Schedules berhasil di-seed.')

  // 4. Buat Master Produk Kue Kering & Varian Toples
  const p1 = await prisma.product.create({
    data: {
      slug: 'golden-nastar-wisman',
      name: 'Golden Nastar Wisman Premium',
      description: 'Nastar klasik mewah dengan 100% butter Wijsman murni dan isian selai nanas madu resep otentik yang dimasak karamel lembut. Kulit nastar lumer di mulut dengan aroma keemasan yang harum.',
      ingredients: ['Wijsman Pure Butter', 'Nanas Madu Subang', 'Tepung Terigu Sangrai', 'Kuning Telur Kampung', 'Gula Tebu Alami', 'Cengkeh'],
      imageUrl: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
      ],
      isPreOrder: true,
      isFeatured: true,
      variants: {
        create: [
          {
            size: 'Toples 250g',
            weightGram: 300,
            price: 85000,
            stock: 20,
          },
          {
            size: 'Toples 500g',
            weightGram: 580,
            price: 165000,
            stock: 15,
          },
        ],
      },
    },
  })

  const p2 = await prisma.product.create({
    data: {
      slug: 'royal-kastengel-edam',
      name: 'Royal Kastengel Keju Edam Tua',
      description: 'Kue kering keju gurih renyah dibuat menggunakan kombinasi keju Edam Belanda tua yang matang alami dan taburan keju Cheddar bakar renyah. Rasa asin gurih keju yang intens dan tekstur yang sangat renyah.',
      ingredients: ['Aged Dutch Edam Cheese', 'French Butter', 'Cheddar Crisp', 'Tepung Terigu Segar', 'Kuning Telur'],
      imageUrl: 'https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=800&q=80',
      ],
      isPreOrder: true,
      isFeatured: true,
      variants: {
        create: [
          {
            size: 'Toples 250g',
            weightGram: 300,
            price: 90000,
            stock: 25,
          },
          {
            size: 'Toples 500g',
            weightGram: 580,
            price: 175000,
            stock: 10,
          },
        ],
      },
    },
  })

  await prisma.product.create({
    data: {
      slug: 'snow-white-putri-salju-mede',
      name: 'Snow White Putri Salju Kacang Mede',
      description: 'Putri salju berbentuk bulan sabit dengan adonan kacang mede panggang pilihan yang gurih, diselimuti gula salju dingin manis segar yang langsung meleleh di ujung lidah.',
      ingredients: ['Kacang Mede Panggang', 'Mentega Wijsman', 'Gula Dingin Glukosa', 'Susu Bubuk Full Cream', 'Vanili Alami'],
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      ],
      isPreOrder: false, // Ready stock
      isFeatured: true,
      variants: {
        create: [
          {
            size: 'Toples 250g',
            weightGram: 300,
            price: 80000,
            stock: 30,
          },
          {
            size: 'Toples 500g',
            weightGram: 580,
            price: 155000,
            stock: 18,
          },
        ],
      },
    },
  })

  const p4 = await prisma.product.create({
    data: {
      slug: 'triple-chocolate-chunk-crispy-jar',
      name: 'Triple Chocolate Chunk Crispy Jar',
      description: 'Kue kering cokelat renyah dengan tiga variasi cokelat couverture mewah: 70% dark chocolate chunks, milk chocolate ribbons, dan taburan sea salt flakes. Ditempatkan dalam jar kedap udara untuk menjaga kesegaran renyah.',
      ingredients: ['70% Dark Chocolate Couverture', 'Milk Chocolate', 'Pure Cocoa Butter', 'Fleur de Sel Sea Salt', 'Brown Sugar'],
      imageUrl: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=800&q=80',
      ],
      isPreOrder: false,
      isFeatured: true,
      variants: {
        create: [
          {
            size: 'Jar Segel 300g',
            weightGram: 360,
            price: 95000,
            stock: 40,
          },
        ],
      },
    },
  })

  await prisma.product.create({
    data: {
      slug: 'signature-hampers-delight',
      name: 'Signature Festive Hampers (3 Toples Pilihan)',
      description: 'Paket box hampers eksklusif berisi 3 toples kue kering favorit: Golden Nastar Wisman 250g, Royal Kastengel Edam 250g, dan Putri Salju Mede 250g. Dilengkapi pita beludru emas dan sleeve eksklusif Cookiefy.',
      ingredients: ['Nastar Wisman 250g', 'Kastengel Edam 250g', 'Putri Salju Mede 250g', 'Hardbox Eksklusif Velvet Crumb'],
      imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
      ],
      isPreOrder: true,
      isFeatured: true,
      variants: {
        create: [
          {
            size: 'Bundle Hampers 3 Toples',
            weightGram: 1200,
            price: 275000,
            stock: 25,
          },
        ],
      },
    },
  })

  console.log('✅ Produk dan Varian Toples berhasil di-seed.')

  // 5. Buat Ulasan Awal (Reviews)
  await prisma.review.createMany({
    data: [
      {
        productId: p1.id,
        userId: member.id,
        authorName: 'Sarah Wijaya',
        rating: 5,
        comment: 'Nastar terenak yang pernah saya beli! Selai nanasnya tidak terlalu asam dan butternya terasa sekali wangi Wijsman. Toplesnya juga tertutup rapat tidak remuk saat tiba.',
        isVerified: true,
      },
      {
        productId: p2.id,
        authorName: 'Budi Santoso',
        rating: 5,
        comment: 'Kastengel kejunya legit banget, beneran pakai keju Edam tua berasa gurihnya. Sangat cocok buat teman ngopi.',
        isVerified: true,
      },
      {
        productId: p4.id,
        authorName: 'Clarissa Natalia',
        rating: 5,
        comment: 'Triple chocolate chunk crispy jar-nya nagih parah! Cokelatnya premium dan ada hint sea salt yang bikin seimbang.',
        isVerified: true,
      },
    ],
  })

  // 6. Buat Sample Order & Order Status Log
  const p1Variants = await prisma.productVariant.findMany({ where: { productId: p1.id } })
  const nastarVariant = p1Variants[0] // 250g

  const sampleOrder = await prisma.order.create({
    data: {
      orderNumber: 'CKF-20261025-001',
      trackingToken: 'tr_demo_sarah_001',
      userId: member.id,
      recipientName: 'Sarah Wijaya',
      recipientPhone: '081312345678',
      recipientEmail: 'member@cookiefy.com',
      shippingAddress: 'Jl. Senopati No. 42, Kebayoran Baru',
      city: 'Jakarta Selatan',
      postalCode: '12190',
      courierName: 'GoSend Instant',
      shippingCourier: 'GoSend Instant',
      trackingNumber: 'GOSEND-99887766',
      orderType: OrderType.PRE_ORDER,
      shippingOption: ShippingOption.SHIP_TOGETHER,
      batchScheduleId: batch1.id,
      status: OrderStatus.IN_PRODUCTION,
      subtotal: 170000,
      shippingCost: 20000,
      totalAmount: 190000,
      items: {
        create: [
          {
            variantId: nastarVariant.id,
            quantity: 2,
            price: 85000,
            isPreOrder: true,
          },
        ],
      },
      transactions: {
        create: [
          {
            gateway: 'midtrans',
            gatewayRefId: 'MID-DEMO-TRX-101',
            paymentType: 'qris',
            amount: 190000,
            status: PaymentStatus.PAID,
            paidAt: new Date(),
          },
        ],
      },
      statusLogs: {
        create: [
          {
            status: OrderStatus.PENDING_PAYMENT,
            notes: 'Menunggu konfirmasi pembayaran via QRIS',
            changedBy: 'SYSTEM',
          },
          {
            status: OrderStatus.PAYMENT_VERIFIED,
            notes: 'Pembayaran sebesar Rp 190.000 telah diverifikasi otomatis',
            changedBy: 'SYSTEM_WEBHOOK',
          },
          {
            status: OrderStatus.IN_PRODUCTION,
            notes: 'Pesanan toples dimasukkan ke dalam antrean produksi Batch Tengah Minggu',
            changedBy: admin.id,
          },
        ],
      },
    },
  })

  // 7. Notifikasi Awal untuk Admin
  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: 'Pesanan Baru Masuk!',
      message: `Pesanan ${sampleOrder.orderNumber} senilai Rp 190.000 telah lunas dan siap dijadwalkan produksi.`,
      type: 'ORDER_NEW',
      linkUrl: `/admin/orders`,
      isRead: false,
    },
  })

  console.log('✅ Sample Order & Notifikasi berhasil di-seed.')
  console.log('🎉 Seeding Cookiefy database SELESAI!')
}

main()
  .catch((e) => {
    console.error('❌ Terjadi kesalahan saat seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
