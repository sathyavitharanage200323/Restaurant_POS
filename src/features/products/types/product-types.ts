export interface ProductView {
  id: number
  sku: string
  name: string
  description: string | null
  categoryKey: string
  price: number
  costPrice: number
  imageRef: string | null
  badge: string | null
  tags: string[]
  modifiers: string[]
  isAvailable: boolean
  stockTracked: boolean
  stockQty: number
  isArchived: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface CategoryView {
  id: number
  key: string
  name: string
  description: string | null
  sortOrder: number
  isArchived: boolean
}

export interface ProductPreview {
  id: string
  code: string
  name: string
  description: string
  price: number
  image: string
  badge?: string
  categories: string[]
  tags: string[]
  modifiers: string[]
}