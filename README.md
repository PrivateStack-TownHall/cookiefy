# Cookiefy

Workspace proyek brand & web e-commerce **Cookiefy** — toko cookies artisanal dan kue kering toples (250g, 500g) dengan dukungan pesanan *Ready Stock*, *Pre-Order* berbasis jadwal batch, dan *Hybrid*.

## Struktur Pengelompokan Folder Proyek

Struktur folder mengikuti pola workspace `Protein Shack`:

```text
Cookiefy/
├── applications/                  # Aplikasi web e-commerce (Next.js 16 + Prisma + PostgreSQL)
│   ├── .git/                      # Repositori Git lokal (dibiarkan di dalam applications/ untuk saat ini)
│   ├── app/
│   │   ├── (storefront)/          # [FE] Route group storefront publik (URL tetap tanpa prefix)
│   │   ├── admin/                 # [FE] Panel Admin & Kitchen Sheet (/admin/*)
│   │   ├── actions/               # [BE] Server Actions (auth, checkout, admin*)
│   │   └── api/                   # [BE] HTTP API (auth/session, docs, docs.json, webhooks/payment)
│   ├── pages/api/admin/upload.ts  # [BE] Endpoint upload gambar (multer + validasi magic bytes)
│   ├── frontend/
│   │   ├── components/            # Komponen UI bersama (Navbar, Footer, FooterAdminLink, HomeProductCard)
│   │   └── context/               # Client contexts (AuthContext, CartContext)
│   ├── backend/
│   │   ├── auth/                  # session.ts & auth.ts (HMAC-SHA256 + requireAdmin)
│   │   ├── db/                    # prisma.ts
│   │   ├── docs/                  # openapi.ts (OpenAPI 3.0.3)
│   │   └── services/              # blog.ts & orderInventory.ts
│   ├── shared/format.ts           # Formatter singleton (Rupiah, tanggal batch, datetime)
│   ├── prisma/                    # schema.prisma & seed.ts
│   ├── proxy.ts                   # Guard rute Next.js 16 (/admin/*, /login)
│   ├── tests/e2e_checkout.ts      # Script uji alur checkout
│   └── README.md                  # Dokumentasi workspace applications
├── documentations/
│   ├── brands/                    # Aset logo resmi brand (saat ini masih kosong)
│   ├── guides/                    # Design system (velvet_crumb/DESIGN.md, warm_crumble/DESIGN.md, README.md)
│   └── illustrations/             # 15 screenshot PNG referensi halaman Cookiefy
├── prototype/                     # 15 folder referensi desain halaman (code.html & screen.png)
├── .gitignore                     # Aturan ignore root workspace
├── package.json                   # Task runner root (cookiefy)
├── package-lock.json              # Lockfile root workspace
└── README.md
```

### `applications/`

- **Storefront (`app/`)**: `/`, `/cookies`, `/cookies/[slug]`, `/cart`, `/checkout`, `/order/tracking/[token]`, `/blog`, `/about-us`, `/contact-us`, `/login`
- **Admin Panel (`app/admin/`)**: `/admin`, `/admin/products`, `/admin/products/new`, `/admin/orders`, `/admin/batches`, `/admin/kitchen-sheet` (dilindungi RBAC `ADMIN` via `proxy.ts`, layout server, dan `requireAdmin()`)
- **Server Actions (`app/actions/`)**: `auth.ts`, `checkout.ts`, `adminOrder.ts`, `adminBatch.ts`, `adminProduct.ts`
- **API Routes**:
  - `app/api/docs/route.ts` — Swagger UI interaktif (`/api/docs`)
  - `app/api/docs.json/route.ts` — spesifikasi OpenAPI 3.0.3 JSON (`/api/docs.json`)
  - `app/api/auth/session/route.ts` — pemeriksaan status sesi login (`GET /api/auth/session`)
  - `app/api/webhooks/payment/route.ts` — webhook pembayaran Midtrans (verifikasi signature SHA-512, `gross_amount`, `fraud_status`, idempotensi, dan rollback stok/kuota saat batal/expired)
  - `pages/api/admin/upload.ts` — `POST` upload gambar khusus `ADMIN` via `multer` (maks. 10 file, 10 MB per file, hanya JPG/PNG/WebP tervalidasi *magic bytes*, disimpan ke `public/uploads/`)

### `documentations/`

- `brands/` — folder aset logo resmi (saat ini berisi `.gitkeep`)
- `guides/` — indeks panduan serta spesifikasi design system `velvet_crumb/DESIGN.md` dan `warm_crumble/DESIGN.md`
- `illustrations/` — 15 file PNG referensi tampilan halaman (`about_us_cookiefy.png` hingga `your_cart_cookiefy_2.png`)

### `prototype/`

Berisi 15 folder desain layar HTML & PNG: `about_us_cookiefy`, `baking_tips_category_cookiefy`, `blog_cookiefy`, `blog_detail_cookiefy`, `blog_list_cookiefy`, `contact_us_cookiefy`, `cookies_collection_cookiefy`, `freshly_baked_cookiefy`, `home_cookiefy_1`, `home_cookiefy_2`, `our_cookies_cookiefy`, `triple_chocolate_chunk_cookiefy_1`, `triple_chocolate_chunk_cookiefy_2`, `your_cart_cookiefy_1`, `your_cart_cookiefy_2`.

## Tech Stack (`applications/`)

- **Framework**: Next.js `16.4.3`, React `19.3.0`, TypeScript `5`
- **Styling**: Tailwind CSS `4` (`@tailwindcss/turbopack`), Google Fonts (`Plus Jakarta Sans`, `Be Vietnam Pro`, `Material Symbols Outlined`)
- **Database & ORM**: PostgreSQL + Prisma `6.19.3` (PostgreSQL lokal maupun Supabase Cloud)
- **Lainnya**: `zod`, `bcryptjs`, `lucide-react`, `multer`, `clsx`, `tailwind-merge`, `tsx`

## Model Database Utama

Didefinisikan di `applications/prisma/schema.prisma`:

- `User`, `Address`, `Notification`, `Review`
- `Product`, `ProductVariant`
- `BatchSchedule` (kuota kapasitas batch produksi *Pre-Order*)
- `Order` (tipe: `READY_STOCK`, `PRE_ORDER`, `HYBRID`; opsi kirim: `SHIP_TOGETHER`, `SPLIT_SHIPMENT`), `OrderItem`, `Transaction`, `OrderStatusLog`

## Menjalankan Secara Lokal

Perintah dapat dijalankan langsung dari root `Cookiefy/`:

```bash
npm run install:all
npm run setup:env   # menyalin applications/.env.example ke .env jika belum ada
```

Sesuaikan `applications/.env` (database lokal/Supabase, Midtrans, Resend, Blog API opsional, auth), lalu:

```bash
npm run db:push
npm run db:seed
npm run dev
```

> **Catatan:** `applications/prisma/seed.ts` menghapus data lama di semua tabel terkait sebelum mengisi ulang data contoh.

Buka `http://localhost:3000`.

### Script Tersedia (Root `package.json`)

| Script | Kegunaan |
| :--- | :--- |
| `npm run install:all` | Install dependensi di `applications/` |
| `npm run setup:env` | Salin `applications/.env.example` ke `applications/.env` jika belum ada |
| `npm run dev` | Menjalankan server development Next.js |
| `npm run build` | Build produksi Next.js |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan ESLint |
| `npm run db:push` | Sinkronisasi skema Prisma ke database |
| `npm run db:seed` | Mengisi data contoh melalui `prisma/seed.ts` |
| `npm run db:studio` | Membuka Prisma Studio |
| `npm run test:checkout` | Menjalankan `applications/tests/e2e_checkout.ts` |

## Status Repositori Git

- Repositori Git lokal saat ini tetap dibiarkan di **`applications/.git`** (branch `master`, tanpa remote, commit terakhir `838f33e Initial commit from Create Next App`).
- Root `Cookiefy/`, `documentations/`, dan `prototype/` belum diinisialisasi ke Git.
