import type { NextApiRequest, NextApiResponse } from 'next'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import crypto from 'crypto'
import { getSessionFromCookieHeader } from '@/backend/auth/session'

const uploadDir = path.join(process.cwd(), 'public', 'uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}

function matchesImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (mimeType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (mimeType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    )
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    )
  }
  return false
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir)
  },
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype]
    if (!ext) {
      return cb(new Error('Format file tidak didukung. Gunakan JPG, PNG, atau WebP.'), '')
    }
    const name = `cookiefy-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`
    cb(null, name)
  },
})

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!MIME_TO_EXT[file.mimetype]) {
      return cb(new Error('Format file tidak didukung. Hanya JPG, PNG, dan WebP yang diizinkan.'))
    }
    cb(null, true)
  },
})

export const config = {
  api: {
    bodyParser: false,
  },
}

function runMiddleware(
  req: NextApiRequest,
  res: NextApiResponse,
  fn: ReturnType<typeof upload.array>
) {
  return new Promise<void>((resolve, reject) => {
    fn(req as never, res as never, (result: unknown) => {
      if (result instanceof Error) {
        return reject(result)
      }
      return resolve()
    })
  })
}

function cleanupFiles(files: Express.Multer.File[]) {
  for (const file of files) {
    try {
      if (file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path)
      }
    } catch {
      // Abaikan error saat cleanup file invalid
    }
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const session = getSessionFromCookieHeader(req.headers.cookie)
  if (!session) {
    return res.status(401).json({ error: 'Silakan login terlebih dahulu.' })
  }
  if (session.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Akses ditolak. Hanya ADMIN yang dapat mengunggah gambar.' })
  }

  let uploadedFiles: Express.Multer.File[] = []

  try {
    await runMiddleware(req, res, upload.array('images', 10))
    const files = ((req as unknown as { files?: Express.Multer.File[] }).files) ?? []
    uploadedFiles = files

    if (files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada file gambar yang diunggah.' })
    }

    for (const file of files) {
      const fd = fs.openSync(file.path, 'r')
      const header = Buffer.alloc(16)
      try {
        fs.readSync(fd, header, 0, 16, 0)
      } finally {
        fs.closeSync(fd)
      }

      if (!matchesImageMagicBytes(header, file.mimetype)) {
        cleanupFiles(files)
        return res.status(400).json({
          error: 'Konten file tidak sesuai dengan format gambar JPG, PNG, atau WebP.',
        })
      }
    }

    const fileUrls = files.map((f) => `/uploads/${f.filename}`)
    return res.status(200).json({ success: true, urls: fileUrls })
  } catch (err: unknown) {
    if (uploadedFiles.length > 0) {
      cleanupFiles(uploadedFiles)
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'Ukuran file maksimal 10MB per gambar.' })
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ error: 'Maksimal 10 gambar dalam satu kali unggah.' })
      }
      return res.status(400).json({ error: 'Unggah gambar tidak valid.' })
    }

    if (err instanceof Error && err.message.includes('Format file tidak didukung')) {
      return res.status(400).json({ error: err.message })
    }

    console.error('Multer upload error:', err)
    return res.status(500).json({ error: 'Upload gagal.' })
  }
}
