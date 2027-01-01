'use client'

import React, { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createProductWithImages } from '@/app/actions/adminProduct'

interface VariantInput {
  size: string
  weightGram: number
  price: number
  stock: number
}

export default function NewProductClient() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Form states
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [isPreOrder, setIsPreOrder] = useState(false)

  // Uploaded files list (stored in state for submission, but not displayed as image previews per request)
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([])
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null)

  const [variants, setVariants] = useState<VariantInput[]>([
    { size: 'Toples 250g', weightGram: 300, price: 85000, stock: 20 },
    { size: 'Toples 500g', weightGram: 580, price: 165000, stock: 15 },
  ])

  const handleNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setName(val)
    const autoSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    setSlug(autoSlug)
  }, [])

  // Multer Multi-image Upload
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setFormError(null)
    setUploadSuccessMessage(null)

    const formData = new FormData()
    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i])
    }

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (res.ok && data.urls) {
        setUploadedUrls((prev) => [...prev, ...data.urls])
        // Informative confirmation without rendering the image thumbnails
        setUploadSuccessMessage(
          `✓ ${data.urls.length} file gambar berhasil diunggah ke server via Multer.`
        )
      } else {
        setFormError(data.error || 'Gagal mengunggah gambar.')
      }
    } catch {
      setFormError('Terjadi kesalahan jaringan saat upload gambar.')
    } finally {
      e.target.value = ''
      setUploading(false)
    }
  }, [])

  const handleAddVariant = useCallback(() => {
    setVariants((prev) => [
      ...prev,
      { size: 'Jar Segel 300g', weightGram: 350, price: 90000, stock: 10 },
    ])
  }, [])

  const handleRemoveVariant = useCallback((index: number) => {
    if (variants.length <= 1) return
    setVariants((prev) => prev.filter((_, i) => i !== index))
  }, [variants.length])

  const handleVariantChange = useCallback(
    (index: number, field: keyof VariantInput, value: string | number) => {
      setVariants((prev) =>
        prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
      )
    },
    []
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) {
      setFormError('Nama produk dan URL slug wajib diisi.')
      return
    }

    for (const v of variants) {
      if (!v.size.trim()) {
        setFormError('Ukuran kemasan setiap varian wajib diisi.')
        return
      }
      if (!Number.isFinite(v.price) || v.price <= 0) {
        setFormError(`Harga varian "${v.size}" harus lebih dari 0.`)
        return
      }
      if (!Number.isInteger(v.weightGram) || v.weightGram <= 0) {
        setFormError(`Berat varian "${v.size}" harus bilangan bulat lebih dari 0.`)
        return
      }
      if (!Number.isInteger(v.stock) || v.stock < 0) {
        setFormError(`Stok varian "${v.size}" minimal 0.`)
        return
      }
    }

    setLoading(true)
    setFormError(null)

    const ingredientsList = ingredients
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const mainImg =
      uploadedUrls[0] ||
      'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=80'

    try {
      const res = await createProductWithImages({
        name,
        slug,
        description,
        ingredients: ingredientsList,
        imageUrl: mainImg,
        images: uploadedUrls.length > 0 ? uploadedUrls : [mainImg],
        isPreOrder,
        variants,
      })

      if (res.success) {
        router.push('/admin/products')
        router.refresh()
      } else {
        setFormError(res.error || 'Gagal menyimpan produk.')
        setLoading(false)
      }
    } catch {
      setFormError('Terjadi kesalahan jaringan saat menyimpan produk.')
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Breadcrumb & Title */}
      <div className="space-y-1">
        <nav className="flex items-center gap-2 text-xs text-[#83746b] font-medium">
          <Link href="/admin/products" className="hover:text-[#6f4627]">
            Katalog Produk
          </Link>
          <span className="material-symbols-outlined text-xs">chevron_right</span>
          <span className="text-[#2e1505] font-bold">Tambah Produk Baru</span>
        </nav>
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#2e1505] tracking-tight">
          Halaman Tambah Produk Toples
        </h1>
        <p className="text-xs text-[#51443c]">
          Lengkapi data spesifikasi produk, unggah berkas gambar via Multer, dan konfigurasi varian toples.
        </p>
      </div>

      {formError && (
        <div className="p-4 rounded-md bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold border border-[#ba1a1a]/20">
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 md:p-8 bg-[#fff1eb] rounded-md border border-[#ffeae0] shadow-sm space-y-6 text-xs">
        {/* Section 1: Informasi Produk */}
        <div className="space-y-4">
          <h3 className="font-extrabold text-sm text-[#2e1505] border-b border-[#ffeae0] pb-2">
            1. Informasi Dasar Produk
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-[#51443c] block mb-1">
                Nama Produk Toples *
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Choco Butter Palm Cheese"
                value={name}
                onChange={handleNameChange}
                className="w-full bg-white p-3 rounded border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-1 focus:ring-[#6f4627]"
              />
            </div>

            <div>
              <label className="font-bold text-[#51443c] block mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                required
                placeholder="choco-butter-palm-cheese"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-white p-3 rounded border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-1 focus:ring-[#6f4627]"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-[#51443c] block mb-1">
              Deskripsi Produk
            </label>
            <textarea
              rows={3}
              placeholder="Kue kering renyah dengan rasa keju gurih yang dimasak dengan butter Wijsman murni..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white p-3 rounded border border-[#ffeae0] text-xs text-[#2e1505] focus:outline-none focus:ring-1 focus:ring-[#6f4627]"
            />
          </div>

          <div>
            <label className="font-bold text-[#51443c] block mb-1">
              Bahan Baku Pilihan (Pisahkan dengan koma)
            </label>
            <input
              type="text"
              placeholder="Wijsman Butter, Keju Edam, Tepung Sangrai, Gula Tebu"
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              className="w-full bg-white p-3 rounded border border-[#ffeae0] text-xs text-[#2e1505]"
            />
          </div>
        </div>

        {/* Section 2: Upload Multiple Image via Multer (Tanpa Tampilan Gambar) */}
        <div className="space-y-4 pt-2">
          <h3 className="font-extrabold text-sm text-[#2e1505] border-b border-[#ffeae0] pb-2">
            2. Unggah Multiple Gambar Produk (Multer)
          </h3>

          <div className="p-5 bg-white rounded-md border border-[#ffeae0] space-y-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <span className="font-bold text-[#6f4627] block text-xs">
                  Pilih Berkas Foto Produk (Bisa Pilih Lebih Dari 1)
                </span>
                <span className="text-[11px] text-[#83746b]">
                  Mendukung JPG, PNG, WebP hingga 10MB per berkas via Multer Disk Storage.
                </span>
              </div>

              <label className="bg-[#6f4627] text-white px-4 py-2 rounded-md font-bold text-xs cursor-pointer hover:bg-[#8b5e3c] transition-colors shrink-0">
                {uploading ? 'Mengunggah...' : '+ Pilih Berkas Gambar'}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Status Notifikasi (Sesuai permintaan: gambar yang di-upload TIDAK PERLU ditampilkan) */}
            {uploadSuccessMessage && (
              <div className="p-3 bg-[#dcfce7] text-[#166534] rounded-md text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                <span>{uploadSuccessMessage}</span>
                <span className="text-[11px] opacity-80">(Total {uploadedUrls.length} berkas tersimpan)</span>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Tipe Penjualan */}
        <div className="space-y-3 pt-2">
          <h3 className="font-extrabold text-sm text-[#2e1505] border-b border-[#ffeae0] pb-2">
            3. Model Penjualan
          </h3>

          <div className="flex items-center gap-2.5 bg-white p-4 rounded-md border border-[#ffeae0]">
            <input
              type="checkbox"
              id="isPreOrderCheckbox"
              checked={isPreOrder}
              onChange={(e) => setIsPreOrder(e.target.checked)}
              className="w-4 h-4 rounded text-[#6f4627] focus:ring-[#6f4627]"
            />
            <label htmlFor="isPreOrderCheckbox" className="font-bold text-[#2e1505] cursor-pointer">
              Produk ini adalah Pre-Order (PO) Berdasarkan Kalender Batch Dapur
            </label>
          </div>
        </div>

        {/* Section 4: Varian Toples */}
        <div className="space-y-4 pt-2">
          <div className="flex justify-between items-center border-b border-[#ffeae0] pb-2">
            <h3 className="font-extrabold text-sm text-[#2e1505]">
              4. Varian Kemasan Toples & Harga
            </h3>
            <button
              type="button"
              onClick={handleAddVariant}
              className="text-xs font-bold text-[#6f4627] hover:underline"
            >
              + Tambah Baris Varian
            </button>
          </div>

          <div className="space-y-2">
            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-2 items-center bg-white p-3 rounded-md border border-[#ffeae0]"
              >
                <div className="col-span-12 sm:col-span-4">
                  <label className="text-[10px] font-bold text-[#83746b] block mb-0.5">
                    Ukuran Kemasan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Toples 250g"
                    value={v.size}
                    onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                    className="w-full p-2 rounded border border-[#ffeae0] text-xs font-bold"
                  />
                </div>

                <div className="col-span-4 sm:col-span-3">
                  <label className="text-[10px] font-bold text-[#83746b] block mb-0.5">
                    Harga (IDR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="85000"
                    value={v.price}
                    onChange={(e) =>
                      handleVariantChange(idx, 'price', Number(e.target.value))
                    }
                    className="w-full p-2 rounded border border-[#ffeae0] text-xs"
                  />
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <label className="text-[10px] font-bold text-[#83746b] block mb-0.5">
                    Berat (Gram)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    step={1}
                    placeholder="300"
                    value={v.weightGram}
                    onChange={(e) =>
                      handleVariantChange(idx, 'weightGram', Number(e.target.value))
                    }
                    className="w-full p-2 rounded border border-[#ffeae0] text-xs"
                  />
                </div>

                <div className="col-span-3 sm:col-span-2">
                  <label className="text-[10px] font-bold text-[#83746b] block mb-0.5">
                    Stok Ready
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={1}
                    placeholder="20"
                    value={v.stock}
                    onChange={(e) =>
                      handleVariantChange(idx, 'stock', Number(e.target.value))
                    }
                    className="w-full p-2 rounded border border-[#ffeae0] text-xs"
                  />
                </div>

                <div className="col-span-1 text-center pt-3 sm:pt-4">
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() => handleRemoveVariant(idx)}
                    className="text-[#ba1a1a] hover:opacity-75 p-1 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="Hapus varian"
                  >
                    <span className="material-symbols-outlined text-base">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end pt-4 border-t border-[#ffeae0]">
          <Link
            href="/admin/products"
            className="px-5 py-2.5 rounded-md font-bold text-xs text-[#83746b] hover:bg-white border border-[#ffeae0] transition-colors"
          >
            Batal
          </Link>

          <button
            type="submit"
            disabled={loading || uploading}
            className="px-8 py-2.5 rounded-md font-bold text-xs bg-[#6f4627] text-white hover:bg-[#8b5e3c] transition-all disabled:opacity-50 shadow-md active:scale-95"
          >
            {loading ? 'Menyimpan...' : 'Simpan Produk Toples'}
          </button>
        </div>
      </form>
    </div>
  )
}
