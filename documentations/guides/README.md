# Dokumentasi Cookiefy (`documentations/guides`)

Panduan desain dan referensi teknis proyek **Cookiefy** — toko cookies artisanal dan kue kering toples (*The Artisanal Digital Kitchen*).

## Daftar Panduan & Design System

| Dokumen | Ringkasan Isi |
| :--- | :--- |
| **[Velvet Crumb — DESIGN.md](./velvet_crumb/DESIGN.md)** | Strategi design system *The Artisanal Digital Kitchen* (warna tonal, tipografi `Plus Jakarta Sans` + `Be Vietnam Pro`, elevasi, komponen, dan arahan fotografi). |
| **[Warm Crumble — DESIGN.md](./warm_crumble/DESIGN.md)** | Strategi design system *The Artisanal Batch* (*The Digital Pâtisserie*, hierarki permukaan, interaksi komponen, dan tekstur *crumb*). |

## Struktur Repositori Saat Ini

```text
Cookiefy/
├── applications/                  # Aplikasi full-stack Next.js 16 + Prisma + PostgreSQL (memuat .git lokal)
├── documentations/
│   ├── brands/                    # Aset logo resmi brand (saat ini masih kosong)
│   ├── guides/                    # Panduan & dokumen DESIGN.md (folder ini)
│   └── illustrations/             # 15 screenshot PNG referensi tampilan halaman
├── prototype/                     # 15 folder referensi desain halaman (code.html & screen.png)
├── .gitignore                     # Konfigurasi Git ignore workspace
├── package.json                   # Task runner root (cookiefy)
├── package-lock.json              # Lockfile workspace root
└── README.md                      # Ringkasan utama proyek
```
