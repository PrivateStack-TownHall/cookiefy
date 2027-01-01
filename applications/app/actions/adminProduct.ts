'use server'

import { prisma } from '@/backend/db/prisma'
import { AuthError, requireAdmin } from '@/backend/auth/auth'
import { revalidatePath } from 'next/cache'

export interface CreateProductInput {
  name: string
  slug: string
  description: string
  ingredients: string[]
  imageUrl: string
  images: string[]
  isPreOrder: boolean
  variants: Array<{
    size: string
    weightGram: number
    price: number
    stock: number
  }>
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim()
  if (trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..')
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export async function createProductWithImages(data: CreateProductInput) {
  try {
    await requireAdmin()
    const name = data.name?.trim()
    const rawSlug = data.slug?.trim()
    const imageUrl = data.imageUrl?.trim()

    if (!name || !rawSlug || !imageUrl) {
      return { success: false, error: 'Nama produk, slug, dan gambar utama wajib diisi.' }
    }

    if (!isSafeImageUrl(imageUrl)) {
      return { success: false, error: 'URL gambar utama tidak valid.' }
    }

    const sanitizedImages = (data.images && data.images.length > 0 ? data.images : [imageUrl])
      .map((u) => u.trim())
      .filter(Boolean)

    if (sanitizedImages.some((u) => !isSafeImageUrl(u))) {
      return { success: false, error: 'Terdapat URL gambar yang tidak valid.' }
    }

    if (!data.variants || data.variants.length === 0) {
      return { success: false, error: 'Minimal harus ada 1 varian kemasan toples.' }
    }

    const normalizedVariants = []
    for (const v of data.variants) {
      const size = v.size?.trim()
      const weightGram = Number(v.weightGram)
      const price = Number(v.price)
      const stock = Number(v.stock)

      if (!size) {
        return { success: false, error: 'Ukuran kemasan setiap varian wajib diisi.' }
      }
      if (!Number.isInteger(weightGram) || weightGram <= 0) {
        return { success: false, error: `Berat untuk varian "${size}" harus bilangan bulat lebih dari 0.` }
      }
      if (!Number.isFinite(price) || price <= 0) {
        return { success: false, error: `Harga untuk varian "${size}" harus lebih dari 0.` }
      }
      if (!Number.isInteger(stock) || stock < 0) {
        return { success: false, error: `Stok untuk varian "${size}" harus bilangan bulat minimal 0.` }
      }

      normalizedVariants.push({ size, weightGram, price, stock })
    }

    // Generate clean non-empty unique slug
    let finalSlug = rawSlug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (!finalSlug) {
      finalSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    }
    if (!finalSlug) {
      finalSlug = `produk-${Date.now()}`
    }

    const existing = await prisma.product.findUnique({ where: { slug: finalSlug } })
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-6)}`
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        description: data.description?.trim() ?? '',
        ingredients: (data.ingredients ?? []).map((i) => i.trim()).filter(Boolean),
        imageUrl,
        images: sanitizedImages,
        isPreOrder: Boolean(data.isPreOrder),
        variants: {
          create: normalizedVariants,
        },
      },
    })

    revalidatePath('/admin/products')
    revalidatePath('/cookies')
    revalidatePath('/')
    return { success: true, productId: product.id }
  } catch (err: unknown) {
    if (err instanceof AuthError) {
      return { success: false, error: err.message }
    }
    console.error('Create product error:', err)
    return { success: false, error: 'Gagal menyimpan produk.' }
  }
}

export async function updateVariantStock(variantId: string, newStock: number) {
  try {
    await requireAdmin()
    if (!variantId || !variantId.trim()) {
      return { success: false, error: 'ID varian tidak valid.' }
    }
    if (!Number.isInteger(newStock) || newStock < 0) {
      return { success: false, error: 'Stok harus berupa bilangan bulat minimal 0.' }
    }

    await prisma.productVariant.update({
      where: { id: variantId },
      data: { stock: newStock },
    })

    revalidatePath('/admin/products')
    revalidatePath('/cookies')
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message }
    }
    console.error('Update variant stock error:', error)
    return { success: false, error: 'Gagal memperbarui stok varian.' }
  }
}

export async function toggleProductPreOrder(productId: string) {
  try {
    await requireAdmin()
    if (!productId || !productId.trim()) {
      return { success: false, error: 'ID produk tidak valid.' }
    }

    await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({ where: { id: productId } })
      if (!existing) {
        throw new Error('PRODUCT_NOT_FOUND')
      }
      await tx.product.update({
        where: { id: productId },
        data: { isPreOrder: !existing.isPreOrder },
      })
    })

    revalidatePath('/admin/products')
    revalidatePath('/cookies')
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: error.message }
    }
    if (error instanceof Error && error.message === 'PRODUCT_NOT_FOUND') {
      return { success: false, error: 'Produk tidak ditemukan.' }
    }
    console.error('Toggle product PO error:', error)
    return { success: false, error: 'Gagal mengubah tipe penjualan produk.' }
  }
}
