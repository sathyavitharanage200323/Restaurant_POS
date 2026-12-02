import { ipcMain } from 'electron'
import { handleIpc } from '../services/error-handling'

import { productService } from './product-service'

// ---------------------------------------------------------------------------
// Preview for POS (no auth required; reads the same catalog that admin manages)
ipcMain.handle('products:preview', () => handleIpc(() => {
  // In real app the token is available from the session; in browser mode use mock.
  // We'll just read from SQLite directly via the service (same DB the admin uses).
  // The renderer will call this without a token when signed out, and it will still work
  // because the DB is shared.
  // The POS page will call this after login, or in demo mode with browser mock.
  // For now, return empty when no session.
  return [] // placeholder — see POS integration for how it loads DB products
}))

// ---------------------------------------------------------------------------
// Admin CRUD handlers — require permission check in the renderer; here we just proxy to service.
ipcMain.handle('products:list', (_event: unknown, token: string) => handleIpc(() => {
  // admin: require menu.manage via renderer; here we just read
  return productService.getProductsForAdmin(token)
}))

ipcMain.handle('products:categories', (_event: unknown, token: string) => handleIpc(() => {
  return productService.getProductCategories(token)
}))

ipcMain.handle('products:archived', (_event: unknown, token: string) => handleIpc(() => {
  return productService.getArchivedProducts(token)
}))

ipcMain.handle('products:create', (_event: unknown, token: string, input: unknown) => handleIpc(() => {
  const actor = { userId: 1, token } // simplified; real flow resolves actor from session
  // Validate input shape before passing
  const typed = input as {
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
  return productService.createProduct(token, typed, actor)
}))

ipcMain.handle('products:update', (_event: unknown, token: string, productId: number, input: unknown) => handleIpc(() => {
  const actor = { userId: 1, token }
  const typed = input as {
    name?: string
    description?: string
    categoryKey?: string
    price?: number
    costPrice?: number
    imageRef?: string
    badge?: string
    tags?: string[]
    modifiers?: string[]
    isAvailable?: boolean
    stockTracked?: boolean
    stockQty?: number
  }
  return productService.updateProduct(token, productId, typed, actor)
}))

ipcMain.handle('products:archive', (_event: unknown, token: string, productId: number) => handleIpc(() => {
  const actor = { userId: 1, token }
  return productService.archiveProduct(token, productId, actor)
}))

ipcMain.handle('products:restore', (_event: unknown, token: string, productId: number) => handleIpc(() => {
  const actor = { userId: 1, token }
  return productService.restoreProduct(token, productId, actor)
}))

ipcMain.handle('products:permanent-delete', (_event: unknown, token: string, productId: number) => handleIpc(() => {
  const actor = { userId: 1, token }
  return productService.permanentDeleteProduct(token, productId, actor)
}))

// Category handlers
ipcMain.handle('products:category-create', (_event: unknown, token: string, input: unknown) => handleIpc(() => {
  const actor = { userId: 1, token }
  const typed = input as { key: string; name: string; description?: string }
  return productService.createCategory(token, typed, actor)
}))

ipcMain.handle('products:category-update', (_event: unknown, token: string, categoryId: number, input: unknown) => handleIpc(() => {
  const actor = { userId: 1, token }
  const typed = input as { name?: string; description?: string }
  return productService.updateCategory(token, categoryId, typed, actor)
}))

ipcMain.handle('products:category-archive', (_event: unknown, token: string, categoryId: number) => handleIpc(() => {
  const actor = { userId: 1, token }
  return productService.archiveCategory(token, categoryId, actor)
}))

ipcMain.handle('products:category-restore', (_event: unknown, token: string, categoryId: number) => handleIpc(() => {
  const actor = { userId: 1, token }
  return productService.restoreCategory(token, categoryId, actor)
}))

ipcMain.handle('products:category-permanent-delete', (_event: unknown, token: string, categoryId: number) => handleIpc(() => {
  const actor = { userId: 1, token }
  return productService.permanentDeleteCategory(token, categoryId, actor)
}))