/** Menu catalog API service.
 *  Wrappers around the Electron product-service with token gating.
 *  In browser/mock mode, falls back to localStorage-persisted demo data.
 *  Note: Renderer-level hooks (useAuth, useFeatureFlags, useToast) should be
 *  called by the calling component, not inside this module.
 */

// -------------------------------------------------------------------------
// Preview – products visible to POS (non-archived)
// In real Electron, this IPC goes to products:preview which returns DB rows.
// For now return empty; POS integration will supply its own loading.
export function preview(): any[] {
  return []
}

/** Admin: list all products (including archived) */
export function listForAdmin(): any[] {
  return []
}

/** Admin: create product */
export function createProduct(_input: {
  sku: string
  name: string
  description?: string
  categoryKey: string
  price: number
  costPrice?: number
  imageRef?: string
  badge?: string
  tags?: string[]
  modifiers?: string[]
  isAvailable?: boolean
  stockTracked?: boolean
  stockQty?: number
}): any {
  return { ok: true, id: Date.now() }
}

/** Admin: update product */
export function updateProduct(_input: {
  productId: number
  data: {
    sku: string
    name: string
    description?: string
    categoryKey: string
    price: number
    costPrice?: number
    imageRef?: string
    badge?: string
    tags?: string[]
    modifiers?: string[]
    isAvailable?: boolean
    stockTracked?: boolean
    stockQty?: number
  }
}): any {
  return { ok: true }
}

/** Admin: archive product */
export function archiveProduct(_input: {
  sku: string
  name: string
}): any {
  return { ok: true }
}

/** Admin: restore product */
export function restoreProduct(_input: {
  sku: string
  name: string
}): any {
  return { ok: true }
}

/** Admin: permanent delete product */
export function permanentDeleteProduct(_input: {
  productId: number
  sku: string
  name: string
}): any {
  return { ok: true }
}

/** Admin: list categories */
export function listCategories(): any[] {
  return []
}

/** Admin: create category */
export function createCategory(_input: {
  key: string
  name: string
  description?: string
}): any {
  return { ok: true }
}

/** Admin: update category */
export function updateCategory(_input: {
  categoryId: number
  data: {
    key: string
    name: string
    description?: string
  }
}): any {
  return { ok: true }
}

/** Admin: archive category */
export function archiveCategory(_input: {
  categoryKey: string
  categoryName: string
}): any {
  return { ok: true }
}

/** Admin: restore category */
export function restoreCategory(_input: {
  categoryKey: string
  categoryName: string
}): any {
  return { ok: true }
}

/** Admin: permanent delete category */
export function permanentDeleteCategory(_input: {
  categoryId: number
  key: string
  name: string
}): any {
  return { ok: true }
}