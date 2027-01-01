export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Cookiefy E-Commerce HTTP API',
    version: '1.0.0',
    description:
      'Dokumentasi resmi endpoint HTTP REST pada aplikasi **Cookiefy** (Next.js 16 + Prisma + PostgreSQL).\n\n' +
      '**Akun Seed Uji Coba (Password: `123`):**\n' +
      '- **ADMIN:** `admin@cookiefy.com`\n' +
      '- **MEMBER:** `member@cookiefy.com`\n\n' +
      '**Catatan Arsitektur:** Selain 4 endpoint HTTP di bawah ini, mutasi aplikasi lainnya dijalankan melalui **10 Next.js Server Actions** (`app/actions/`), bukan REST endpoint publik:\n' +
      '- `auth.ts`: `loginAction`, `logoutAction`\n' +
      '- `checkout.ts`: `createCheckoutOrder`\n' +
      '- `adminOrder.ts`: `updateOrderStatus`, `updateOrderTrackingNumber`\n' +
      '- `adminBatch.ts`: `createBatch`, `toggleBatchStatus`\n' +
      '- `adminProduct.ts`: `createProductWithImages`, `updateVariantStock`, `toggleProductPreOrder`\n\n' +
      'Endpoint `/api/admin/upload` memerlukan cookie HttpOnly `cookiefy_session` bertanda tangan HMAC-SHA256 dengan role `ADMIN` (diperoleh setelah login melalui halaman `/login`).',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local Development Server',
    },
  ],
  tags: [
    { name: 'System', description: 'Dokumentasi OpenAPI JSON' },
    { name: 'Authentication', description: 'Pemeriksaan sesi login aktif' },
    { name: 'Webhooks', description: 'Notifikasi pembayaran otomatis dari Midtrans' },
    { name: 'Admin Upload', description: 'Unggah gambar produk khusus ADMIN (multer + magic bytes)' },
  ],
  components: {
    securitySchemes: {
      SessionCookie: {
        type: 'apiKey',
        in: 'cookie',
        name: 'cookiefy_session',
        description:
          'Cookie HttpOnly bertanda tangan HMAC-SHA256 (`<base64url-payload>.<base64url-signature>`), masa berlaku 7 hari.',
      },
    },
    schemas: {
      SessionUser: {
        type: 'object',
        required: ['userId', 'email', 'name', 'role'],
        properties: {
          userId: { type: 'string', example: 'cmyc4bsb80000kll853ijzk8m' },
          email: { type: 'string', format: 'email', example: 'admin@cookiefy.com' },
          name: { type: 'string', example: 'Admin Cookiefy' },
          role: { type: 'string', enum: ['GUEST', 'MEMBER', 'ADMIN'], example: 'ADMIN' },
        },
      },
      SessionResponse: {
        type: 'object',
        required: ['user'],
        properties: {
          user: {
            oneOf: [{ $ref: '#/components/schemas/SessionUser' }, { type: 'null' }],
          },
        },
      },
      MidtransWebhookRequest: {
        type: 'object',
        required: ['order_id', 'status_code', 'gross_amount', 'signature_key', 'transaction_status'],
        properties: {
          order_id: {
            type: 'string',
            description: 'Nomor pesanan Cookiefy (`Order.orderNumber`).',
            example: 'CKF-20261025-001',
          },
          status_code: {
            oneOf: [{ type: 'string' }, { type: 'number' }],
            description: 'Kode status Midtrans yang ikut dihitung dalam signature SHA-512.',
            example: '200',
          },
          gross_amount: {
            oneOf: [{ type: 'string' }, { type: 'number' }],
            description: 'Total tagihan pesanan; wajib cocok dengan `Order.totalAmount` (toleransi <= 0.01).',
            example: '190000.00',
          },
          signature_key: {
            type: 'string',
            description: 'Hash hex SHA-512 dari `order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY`.',
            example: 'a1b2c3d4...',
          },
          transaction_status: {
            type: 'string',
            enum: ['settlement', 'capture', 'pending', 'expire', 'cancel', 'deny', 'refund', 'partial_refund'],
            example: 'settlement',
          },
          fraud_status: {
            type: 'string',
            enum: ['accept', 'challenge', 'deny'],
            description: 'Wajib relevan ketika `transaction_status` adalah `capture` (kosong/tidak dikirim diperlakukan sama dengan `accept`).',
            example: 'accept',
          },
          payment_type: {
            type: 'string',
            description: 'Metode pembayaran dari Midtrans (mis. `qris`, `bank_transfer`, `credit_card`).',
            example: 'qris',
          },
        },
      },
      WebhookSuccessResponse: {
        type: 'object',
        required: ['success', 'message'],
        properties: {
          success: { type: 'boolean', example: true },
          ignored: {
            type: 'boolean',
            description: 'Bernilai `true` bila notifikasi duplikat/terlambat sehingga tidak mengubah status pesanan.',
            example: false,
          },
          message: {
            type: 'string',
            example: 'Webhook processed',
          },
        },
      },
      WebhookMessageError: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', example: 'Invalid signature' },
        },
      },
      UploadSuccessResponse: {
        type: 'object',
        required: ['success', 'urls'],
        properties: {
          success: { type: 'boolean', example: true },
          urls: {
            type: 'array',
            items: { type: 'string', example: '/uploads/cookiefy-1798753012707-a1b2c3d4e5f6.png' },
          },
        },
      },
      UploadErrorResponse: {
        type: 'object',
        required: ['error'],
        properties: {
          error: { type: 'string', example: 'Tidak ada file gambar yang diunggah.' },
        },
      },
    },
  },
  paths: {
    '/api/docs.json': {
      get: {
        tags: ['System'],
        summary: 'Ambil spesifikasi OpenAPI 3.0.3 (JSON)',
        description: 'Mengembalikan dokumen OpenAPI mentah dengan header `Cache-Control: no-store`.',
        responses: {
          '200': {
            description: 'Dokumen OpenAPI JSON berhasil dikembalikan.',
            headers: {
              'Cache-Control': {
                schema: { type: 'string', example: 'no-store' },
              },
            },
            content: {
              'application/json': {
                schema: { type: 'object' },
              },
            },
          },
        },
      },
    },
    '/api/auth/session': {
      get: {
        tags: ['Authentication'],
        summary: 'Cek sesi pengguna aktif',
        description:
          'Membaca dan memverifikasi cookie `cookiefy_session`. Jika belum login atau token tidak valid/kedaluwarsa, tetap mengembalikan HTTP `200` dengan `{ "user": null }`. Selalu menyertakan header `Cache-Control: no-store`.',
        security: [{}, { SessionCookie: [] }],
        responses: {
          '200': {
            description: 'Status sesi saat ini.',
            headers: {
              'Cache-Control': {
                schema: { type: 'string', example: 'no-store' },
              },
            },
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SessionResponse' },
                examples: {
                  authenticated: {
                    summary: 'Pengguna sudah login',
                    value: {
                      user: {
                        userId: 'cmyc4bsb80000kll853ijzk8m',
                        email: 'admin@cookiefy.com',
                        name: 'Admin Cookiefy',
                        role: 'ADMIN',
                      },
                    },
                  },
                  guest: {
                    summary: 'Belum login / cookie tidak valid',
                    value: { user: null },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/webhooks/payment': {
      post: {
        tags: ['Webhooks'],
        summary: 'Webhook notifikasi pembayaran Midtrans',
        description:
          'Memverifikasi signature SHA-512 Midtrans secara *constant-time*, memvalidasi `gross_amount`, mencegah penurunan status (*idempotent*), memperbarui status pesanan & transaksi dalam `prisma.$transaction`, memulihkan stok Ready Stock serta kuota batch PO saat pesanan `CANCELLED` (via `expire`/`cancel`/`deny`/`capture+deny`), dan membuat notifikasi admin pada status `PAID`, `REFUNDED`, atau pembayaran terlambat setelah `CANCELLED`.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MidtransWebhookRequest' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Webhook berhasil diproses atau diabaikan secara idempoten.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebhookSuccessResponse' },
                examples: {
                  processed: {
                    summary: 'Status pesanan diperbarui',
                    value: { success: true, message: 'Webhook processed' },
                  },
                  alreadyPaid: {
                    summary: 'Duplikat atau webhook terlambat pada pesanan lunas',
                    value: { success: true, ignored: true, message: 'Order already paid' },
                  },
                  alreadyCancelled: {
                    summary: 'Webhook pada pesanan batal (peringatan admin dibuat bila PAID)',
                    value: { success: true, ignored: true, message: 'Order already cancelled' },
                  },
                  noChange: {
                    summary: 'Tidak ada perubahan status',
                    value: { success: true, ignored: true, message: 'No status change' },
                  },
                },
              },
            },
          },
          '400': {
            description:
              'Field wajib kurang, `gross_amount` tidak valid atau tidak cocok, atau `transaction_status` / `fraud_status` tidak didukung.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebhookMessageError' },
                examples: {
                  missingFields: {
                    value: { message: 'Missing required Midtrans notification fields' },
                  },
                  invalidAmount: {
                    value: { message: 'Invalid gross_amount' },
                  },
                  amountMismatch: {
                    value: { message: 'Amount mismatch' },
                  },
                  unsupportedStatus: {
                    value: { message: 'Unsupported transaction_status' },
                  },
                  unsupportedFraud: {
                    value: { message: 'Unsupported fraud_status' },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Signature SHA-512 tidak valid.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebhookMessageError' },
                example: { message: 'Invalid signature' },
              },
            },
          },
          '404': {
            description: 'Pesanan dengan `order_id` tersebut tidak ditemukan.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebhookMessageError' },
                example: { message: 'Order not found' },
              },
            },
          },
          '500': {
            description: 'Kesalahan internal server saat memproses payload/transaksi.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebhookMessageError' },
                example: { message: 'Internal server error' },
              },
            },
          },
          '503': {
            description: '`MIDTRANS_SERVER_KEY` belum dikonfigurasi atau masih placeholder.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/WebhookMessageError' },
                example: { message: 'Payment webhook is not configured' },
              },
            },
          },
        },
      },
    },
    '/api/admin/upload': {
      post: {
        tags: ['Admin Upload'],
        summary: 'Unggah multiple gambar produk (khusus ADMIN)',
        description:
          'Menerima unggahan `multipart/form-data` pada field `images` (maks. **10 file**, maks. **10 MB per file**). Hanya menerima MIME `image/jpeg`, `image/png`, dan `image/webp` yang lulus verifikasi *magic bytes* header file. File yang gagal verifikasi langsung dihapus dari disk. File valid disimpan ke `public/uploads/` dengan ekstensi berbasis MIME.',
        security: [{ SessionCookie: [] }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['images'],
                properties: {
                  images: {
                    type: 'array',
                    maxItems: 10,
                    items: {
                      type: 'string',
                      format: 'binary',
                    },
                    description: 'Berkas gambar JPG, PNG, atau WebP (maks. 10 file, maks. 10 MB/file).',
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Seluruh gambar lolos validasi dan berhasil disimpan.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadSuccessResponse' },
              },
            },
          },
          '400': {
            description:
              'Tidak ada file, format MIME tidak didukung, konten gagal validasi *magic bytes*, jumlah file melebihi 10, atau error multer lain.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadErrorResponse' },
                examples: {
                  noFile: {
                    value: { error: 'Tidak ada file gambar yang diunggah.' },
                  },
                  badMime: {
                    value: {
                      error: 'Format file tidak didukung. Hanya JPG, PNG, dan WebP yang diizinkan.',
                    },
                  },
                  badMagicBytes: {
                    value: {
                      error: 'Konten file tidak sesuai dengan format gambar JPG, PNG, atau WebP.',
                    },
                  },
                  tooManyFiles: {
                    value: { error: 'Maksimal 10 gambar dalam satu kali unggah.' },
                  },
                  invalidUpload: {
                    value: { error: 'Unggah gambar tidak valid.' },
                  },
                },
              },
            },
          },
          '401': {
            description: 'Belum login atau cookie `cookiefy_session` tidak valid/kedaluwarsa.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadErrorResponse' },
                example: { error: 'Silakan login terlebih dahulu.' },
              },
            },
          },
          '403': {
            description: 'Pengguna sudah login tetapi bukan role `ADMIN`.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadErrorResponse' },
                example: { error: 'Akses ditolak. Hanya ADMIN yang dapat mengunggah gambar.' },
              },
            },
          },
          '405': {
            description: 'Metode HTTP selain `POST`.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadErrorResponse' },
                example: { error: 'Method not allowed' },
              },
            },
          },
          '413': {
            description: 'Ukuran salah satu file melebihi 10 MB.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadErrorResponse' },
                example: { error: 'Ukuran file maksimal 10MB per gambar.' },
              },
            },
          },
          '500': {
            description: 'Kesalahan internal server saat proses upload.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UploadErrorResponse' },
                example: { error: 'Upload gagal.' },
              },
            },
          },
        },
      },
    },
  },
} as const
