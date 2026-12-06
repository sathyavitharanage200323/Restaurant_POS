import { useCallback, useMemo, useState } from 'react'

import { CATEGORIES, PRODUCTS } from '../data/sampleData'
import type { CategoryKey, Product } from '../types'

const STORAGE_KEY = 'lankaserve.menu.custom'

export interface NewMenuItemInput {
  name: string
  code: string
  description: string
  price: number
  image: string
  category: CategoryKey
  badge?: string
}

function readCustomProducts(): Product[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isProductLike).map(normalizeProduct)
  } catch {
    return []
  }
}

function isProductLike(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeProduct(value: Record<string, unknown>): Product {
  const rawCategories = Array.isArray(value.categories) ? value.categories : []
  const category = String(value.category ?? rawCategories[0] ?? 'hot-dishes') as CategoryKey
  const validCategory = CATEGORIES.some((c) => c.key === category) ? category : 'hot-dishes'
  const categoriesRaw = rawCategories.length > 0 ? rawCategories : [validCategory]
  const categories = categoriesRaw
    .map((c) => String(c) as CategoryKey)
    .filter((c): c is CategoryKey => CATEGORIES.some((opt) => opt.key === c))
  return {
    id: String(value.id ?? `custom-${Date.now()}`),
    code: String(value.code ?? 'CUSTOM'),
    name: String(value.name ?? 'Untitled'),
    description: String(value.description ?? ''),
    price: Number.isFinite(Number(value.price)) ? Number(value.price) : 0,
    image: String(value.image ?? ''),
    badge: typeof value.badge === 'string' && value.badge.trim() ? value.badge.trim() : undefined,
    categories: categories.length > 0 ? categories : [validCategory],
    tags: Array.isArray(value.tags) ? value.tags.map(String) : [],
    modifiers: Array.isArray(value.modifiers) ? value.modifiers.map(String) : [],
  }
}

function writeCustomProducts(products: Product[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
}

function makeId() {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function useProductCatalog() {
  const [customProducts, setCustomProducts] = useState<Product[]>(readCustomProducts)

  const products = useMemo(() => [...customProducts, ...PRODUCTS], [customProducts])

  const addProduct = useCallback((input: NewMenuItemInput) => {
    const name = input.name.trim()
    const code = input.code.trim() || `C-${Date.now().toString().slice(-4)}`
    const description = input.description.trim()
    const price = Number.isFinite(input.price) ? Math.max(0, input.price) : 0
    const category = CATEGORIES.some((c) => c.key === input.category) ? input.category : 'hot-dishes'
    const image = input.image.trim()
    const badge = input.badge?.trim()

    if (!name || price <= 0) {
      throw new Error('Name and a valid price are required.')
    }

    const product: Product = {
      id: makeId(),
      code,
      name,
      description,
      price,
      image,
      badge: badge || undefined,
      categories: [category],
      tags: [],
      modifiers: [],
    }

    setCustomProducts((current) => {
      const next = [product, ...current]
      writeCustomProducts(next)
      return next
    })

    return product
  }, [])

  return { products, customProducts, addProduct }
}
