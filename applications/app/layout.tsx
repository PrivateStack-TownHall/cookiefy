import type { Metadata } from 'next'
import './globals.css'
import { CartProvider } from '@/frontend/context/CartContext'
import { AuthProvider } from '@/frontend/context/AuthContext'

export const metadata: Metadata = {
  title: 'Cookiefy - Artisanal Cookies & Pre-Order Bakery',
  description: 'Gourmet handcrafted cookies & kue kering toples (250g, 500g) baked to perfection. Fresh dispatch & scheduled pre-order batches.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className="h-full scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Be+Vietnam+Pro:wght@300;400;500;600;700&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#fff8f6] text-[#2e1505] antialiased selection:bg-[#ffdcc5] selection:text-[#301400]">
        <AuthProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
