# Applications Workspace — Cookiefy

Aplikasi full-stack **Cookiefy** berbasis Next.js 16 (App Router + Pages API untuk upload), Prisma 6, dan PostgreSQL dengan pemisahan folder **Front End**, **Back End**, dan **Shared** yang jelas.

## Struktur Folder (Front End vs Back End)

```text
applications/
├── app/
│   ├── (storefront)/              # [Front End] Halaman publik (URL tetap: /, /cookies, /cart, /checkout, /blog, /about-us, /contact-us, /login, /order/tracking/[token])
│   ├── admin/                     # [Front End] Panel Admin & Kitchen Sheet (/admin/*, dilindungi RBAC ADMIN)
│   ├── actions/                   # [Back End] Next.js Server Actions (auth, checkout, adminOrder, adminBatch, adminProduct)
│   ├── api/                       # [Back End] HTTP API Routes (/api/auth/session, /api/docs, /api/docs.json, /api/webhooks/payment)
│   ├── favicon.ico
│   ├── globals.css
│   └── layout.tsx
├── pages/
│   └── api/admin/upload.ts        # [Back End] Pages API upload gambar (multer, validasi MIME + magic bytes, khusus ADMIN)
├── frontend/
│   ├── components/                # Komponen UI bersama (Navbar, Footer, FooterAdminLink, HomeProductCard)
│   └── context/                   # Client state contexts (AuthContext, CartContext)
├── backend/
│   ├── auth/                      # session.ts (token HMAC-SHA256) & auth.ts (cookie helper + requireAdmin)
│   ├── db/                        # prisma.ts (singleton PrismaClient)
│   ├── docs/                      # openapi.ts (spesifikasi OpenAPI 3.0.3 untuk Swagger UI)
│   └── services/                  # blog.ts (external blog API + ISR) & orderInventory.ts (rollback stok/kuota)
├── shared/
│   └── format.ts                  # Formatter singleton bersama (formatRupiah, formatBatchDate, formatBatchDateLong, formatDateTime)
├── prisma/                        # Skema database & seed PostgreSQL (path standar Prisma)
├── public/uploads/                # Direktori runtime hasil unggah gambar
├── tests/
│   └── e2e_checkout.ts            # Pengujian alur checkout CLI
└── proxy.ts                       # Route guard Next.js 16 (/admin/*, /login)
```

## Perintah Utama

```bash
npm install
npm run db:push
npm run db:seed
npm run dev          # http://localhost:3000 | Swagger UI: http://localhost:3000/api/docs
npm run lint
npm run build
npm run test:checkout
```

## Akun Seed Lokal (Password: `123`)

- **ADMIN:** `admin@cookiefy.com`
- **MEMBER:** `member@cookiefy.com`
