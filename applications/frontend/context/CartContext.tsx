'use client'

import React, { createContext, useContext, useMemo, useCallback, useSyncExternalStore } from 'react'

export interface CartItem {
  id: string // variantId
  productId: string
  productName: string
  slug: string
  imageUrl: string
  size: string
  price: number
  weightGram: number
  quantity: number
  isPreOrder: boolean
}

export type ShippingOption = 'SHIP_TOGETHER' | 'SPLIT_SHIPMENT'

interface CartSnapshot {
  items: CartItem[]
  selectedBatchId: string | null
  shippingOption: ShippingOption
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  totalCount: number
  subtotal: number
  hasPreOrder: boolean
  hasReadyStock: boolean
  isHybrid: boolean
  selectedBatchId: string | null
  setSelectedBatchId: (batchId: string | null) => void
  shippingOption: ShippingOption
  setShippingOption: (option: ShippingOption) => void
}

const CART_KEY = 'cookiefy_cart'
const BATCH_KEY = 'cookiefy_batch_id'
const SHIPPING_KEY = 'cookiefy_shipping_option'

const SERVER_SNAPSHOT: CartSnapshot = {
  items: [],
  selectedBatchId: null,
  shippingOption: 'SHIP_TOGETHER',
}

const CartContext = createContext<CartContextType | undefined>(undefined)

function isValidCartItem(val: unknown): val is CartItem {
  if (!val || typeof val !== 'object') return false
  const item = val as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.productId === 'string' &&
    typeof item.productName === 'string' &&
    typeof item.slug === 'string' &&
    typeof item.imageUrl === 'string' &&
    typeof item.size === 'string' &&
    typeof item.price === 'number' &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    typeof item.weightGram === 'number' &&
    Number.isFinite(item.weightGram) &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    typeof item.isPreOrder === 'boolean'
  )
}

function normalizeDerivedState(next: CartSnapshot): CartSnapshot {
  const hasPO = next.items.some((i) => i.isPreOrder)
  const hasReady = next.items.some((i) => !i.isPreOrder)
  return {
    items: next.items,
    selectedBatchId: hasPO ? next.selectedBatchId : null,
    shippingOption: hasPO && hasReady ? next.shippingOption : 'SHIP_TOGETHER',
  }
}

const listeners = new Set<() => void>()
let cachedRawCart: string | null = null
let cachedRawBatch: string | null = null
let cachedRawShipping: string | null = null
let cachedSnapshot: CartSnapshot = SERVER_SNAPSHOT
let hasInitializedCache = false

function readSnapshotFromStorage(): CartSnapshot {
  try {
    const rawCart = window.localStorage.getItem(CART_KEY)
    const rawBatch = window.localStorage.getItem(BATCH_KEY)
    const rawShipping = window.localStorage.getItem(SHIPPING_KEY)

    if (
      hasInitializedCache &&
      rawCart === cachedRawCart &&
      rawBatch === cachedRawBatch &&
      rawShipping === cachedRawShipping
    ) {
      return cachedSnapshot
    }

    let items: CartItem[] = []
    if (rawCart) {
      const parsed: unknown = JSON.parse(rawCart)
      if (Array.isArray(parsed)) {
        items = parsed.filter(isValidCartItem)
      }
    }

    const shippingOption: ShippingOption =
      rawShipping === 'SPLIT_SHIPMENT' ? 'SPLIT_SHIPMENT' : 'SHIP_TOGETHER'

    cachedRawCart = rawCart
    cachedRawBatch = rawBatch
    cachedRawShipping = rawShipping
    cachedSnapshot = {
      items,
      selectedBatchId: rawBatch || null,
      shippingOption,
    }
    hasInitializedCache = true
    return cachedSnapshot
  } catch (e) {
    console.error('Failed to load cart from storage', e)
    hasInitializedCache = true
    return cachedSnapshot
  }
}

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function updateCartStore(updater: (prev: CartSnapshot) => CartSnapshot) {
  const prev = typeof window !== 'undefined' ? readSnapshotFromStorage() : cachedSnapshot
  const next = updater(prev)
  const serializedCart = JSON.stringify(next.items)
  const serializedBatch = next.selectedBatchId || null
  const serializedShipping = next.shippingOption

  cachedRawCart = serializedCart
  cachedRawBatch = serializedBatch
  cachedRawShipping = serializedShipping
  cachedSnapshot = next
  hasInitializedCache = true

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CART_KEY, serializedCart)
      if (serializedBatch) {
        window.localStorage.setItem(BATCH_KEY, serializedBatch)
      } else {
        window.localStorage.removeItem(BATCH_KEY)
      }
      window.localStorage.setItem(SHIPPING_KEY, serializedShipping)
    } catch (e) {
      console.error('Failed to save cart to storage', e)
    }
  }

  emitChange()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const handleStorage = (e: StorageEvent) => {
    if (e.key === CART_KEY || e.key === BATCH_KEY || e.key === SHIPPING_KEY || e.key === null) {
      listener()
    }
  }
  window.addEventListener('storage', handleStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', handleStorage)
  }
}

function getServerSnapshot(): CartSnapshot {
  return SERVER_SNAPSHOT
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    readSnapshotFromStorage,
    getServerSnapshot
  )

  const { items, selectedBatchId, shippingOption } = snapshot

  const addItem = useCallback((item: CartItem) => {
    const safeQty = Math.floor(Number(item.quantity))
    if (!Number.isFinite(safeQty) || safeQty <= 0) return

    updateCartStore((prev) => {
      const existing = prev.items.find((i) => i.id === item.id)
      const nextItems = existing
        ? prev.items.map((i) =>
            i.id === item.id
              ? { ...i, price: item.price, isPreOrder: item.isPreOrder, quantity: i.quantity + safeQty }
              : i
          )
        : [...prev.items, { ...item, quantity: safeQty }]
      return { ...prev, items: nextItems }
    })
  }, [])

  const removeItem = useCallback((variantId: string) => {
    updateCartStore((prev) =>
      normalizeDerivedState({
        ...prev,
        items: prev.items.filter((i) => i.id !== variantId),
      })
    )
  }, [])

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    const safeQty = Math.floor(Number(quantity))
    if (!Number.isFinite(safeQty) || safeQty <= 0) {
      updateCartStore((prev) =>
        normalizeDerivedState({
          ...prev,
          items: prev.items.filter((i) => i.id !== variantId),
        })
      )
      return
    }
    updateCartStore((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === variantId ? { ...i, quantity: safeQty } : i)),
    }))
  }, [])

  const clearCart = useCallback(() => {
    updateCartStore(() => SERVER_SNAPSHOT)
  }, [])

  const setSelectedBatchId = useCallback((batchId: string | null) => {
    updateCartStore((prev) => ({
      ...prev,
      selectedBatchId: batchId,
    }))
  }, [])

  const setShippingOption = useCallback((option: ShippingOption) => {
    updateCartStore((prev) => ({
      ...prev,
      shippingOption: option,
    }))
  }, [])

  const totalCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0)
  }, [items])

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }, [items])

  const hasPreOrder = useMemo(() => {
    return items.some((item) => item.isPreOrder)
  }, [items])

  const hasReadyStock = useMemo(() => {
    return items.some((item) => !item.isPreOrder)
  }, [items])

  const isHybrid = useMemo(() => {
    return hasPreOrder && hasReadyStock
  }, [hasPreOrder, hasReadyStock])

  const contextValue = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalCount,
      subtotal,
      hasPreOrder,
      hasReadyStock,
      isHybrid,
      selectedBatchId,
      setSelectedBatchId,
      shippingOption,
      setShippingOption,
    }),
    [
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalCount,
      subtotal,
      hasPreOrder,
      hasReadyStock,
      isHybrid,
      selectedBatchId,
      setSelectedBatchId,
      shippingOption,
      setShippingOption,
    ]
  )

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
