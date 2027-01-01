export interface Article {
  id: string | number
  title: string
  slug: string
  excerpt: string
  body: string
  category: string
  date: string
  imageUrl: string
  readTime: string
}

const MOCK_ARTICLES: Article[] = [
  {
    id: 1,
    title: '5 Cara Menyimpan Kue Kering Toples Agar Renyah Hingga 3 Bulan',
    slug: 'cara-menyimpan-kue-kering-toples',
    excerpt: 'Simak tips praktis menjaga toples kue kering tetap kedap udara, terhindar dari jamur, dan tidak beraroma apek.',
    body: 'Kue kering berkualitas membutuhkan penyimpanan yang tepat agar kerenyahannya bertahan maksimal...',
    category: 'Baking & Storage Tips',
    date: '24 Oktober 2026',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    readTime: '4 min read',
  },
  {
    id: 2,
    title: 'Mengenal Perbedaan Mentega Wijsman vs Mentega Biasa pada Kue Nastar',
    slug: 'perbedaan-mentega-wijsman-pada-nastar',
    excerpt: 'Mengapa nastar premium selalu menggunakan butter Wijsman? Ini pengaruhnya pada aroma, tekstur lumer, dan rasa.',
    body: 'Wijsman adalah salted concentrated butter asal Belanda yang memiliki kadar lemak susu hingga 80%...',
    category: 'Artisan Ingredients',
    date: '18 Oktober 2026',
    imageUrl: 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=800&q=80',
    readTime: '5 min read',
  },
  {
    id: 3,
    title: 'Panduan Memilih Hampers Kue Kering untuk Hantaran Hari Raya & Korporat',
    slug: 'panduan-memilih-hampers-kue-kering',
    excerpt: 'Kombinasi rasa manis dan gurih yang tepat untuk bingkisan keluarga, kolega bisnis, dan sahabat tercinta.',
    body: 'Memberikan hampers kue kering adalah tradisi hangat untuk mempererat tali silaturahmi...',
    category: 'Gifting Guide',
    date: '10 Oktober 2026',
    imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
    readTime: '3 min read',
  },
]

export async function fetchArticles(): Promise<Article[]> {
  const apiUrl = process.env.BLOG_API_URL
  const token = process.env.BLOG_API_TOKEN

  if (!apiUrl || apiUrl.includes('jsonplaceholder') || apiUrl.includes('your-api.com')) {
    return MOCK_ARTICLES
  }

  try {
    const res = await fetch(apiUrl, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 }, // ISR 1 hour
    })

    if (!res.ok) {
      console.warn('External Blog API failed, falling back to mock articles')
      return MOCK_ARTICLES
    }

    const data: unknown = await res.json()
    // Handle either direct array or { data: [] }
    const rawList = Array.isArray(data)
      ? data
      : data && typeof data === 'object' && Array.isArray((data as { data?: unknown }).data)
        ? (data as { data: Record<string, unknown>[] }).data
        : []

    if (rawList.length === 0) return MOCK_ARTICLES

    return rawList.map((raw, idx) => {
      const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
      const id =
        typeof item.id === 'string' || typeof item.id === 'number' ? item.id : idx
      const title =
        typeof item.title === 'string'
          ? item.title
          : typeof item.name === 'string'
            ? item.name
            : 'Artikel Cookiefy'
      const body =
        typeof item.body === 'string'
          ? item.body
          : typeof item.content === 'string'
            ? item.content
            : ''
      const excerpt =
        typeof item.excerpt === 'string'
          ? item.excerpt
          : typeof item.summary === 'string'
            ? item.summary
            : body
              ? `${body.slice(0, 120)}...`
              : ''
      return {
        id,
        title,
        slug: typeof item.slug === 'string' ? item.slug : `article-${id}`,
        excerpt,
        body,
        category: typeof item.category === 'string' ? item.category : 'Baking Tips',
        date:
          typeof item.published_at === 'string'
            ? item.published_at
            : typeof item.createdAt === 'string'
              ? item.createdAt
              : 'Oktober 2026',
        imageUrl:
          typeof item.imageUrl === 'string'
            ? item.imageUrl
            : typeof item.featured_image === 'string'
              ? item.featured_image
              : MOCK_ARTICLES[idx % MOCK_ARTICLES.length].imageUrl,
        readTime: typeof item.readTime === 'string' ? item.readTime : '4 min read',
      }
    })
  } catch (err) {
    console.error('Error fetching external blog API:', err)
    return MOCK_ARTICLES
  }
}
