/** Product catalog service for LankaServe RMS menu management.
 *  Uses the shared SQLite database adapter and IPC same patterns as tables-service.
 */
import { recordAudit } from './audit-service'
import { sqliteAdapter } from './database-adapter'
import { AppError } from './error-handling'
import type { ActorContext } from './rbac-service'

/** Minimal product shape returned to renderers (admin page) */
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

/** Minimal category shape */
export interface CategoryView {
  id: number
  key: string
  name: string
  description: string | null
  sortOrder: number
  isArchived: boolean
}

/** Product shape returned to POS preview */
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

/* ------------------------------------------------------------------- */
/* Helper: build a SQL WHERE clause safely for product searches          */

function productWhereArchived(archived = false): string {
  return archived ? 'p.is_archived = 1' : 'p.is_archived = 0'
}

/* Category key -> id map (loaded once per call) */
function loadCategoryMap(query: any): Record<number, string> {
  const rows = query('SELECT id, key FROM product_categories')
  const map: Record<number, string> = {}
  for (const r of rows) {
    map[r.id] = r.key
  }
  return map
}

/* ------------------------------------------------------------------- */
/* Core queries                                                         */

export function getProductCategories(_token: string | null): CategoryView[] {
  // requireMenuManage(token) // caller gates
  const rows = sqliteAdapter.query('SELECT id, key, name, description, sort_order, is_archived FROM product_categories ORDER BY sort_order, name')
  return rows.map((r: { id: number; key: string; name: string; description: string | null; sort_order: number; is_archived: number }) => ({
    id: r.id,
    key: r.key,
    name: r.name,
    description: r.description,
    sortOrder: r.sort_order,
    isArchived: r.is_archived === 1,
  }))
}

export function getProductSnapshot(_token: string | null): ProductPreview[] {
  // requireMenuManage(token)
  const rows = sqliteAdapter
    .query('SELECT id, sku, name, description, price, image_ref, badge, is_archived, is_available FROM products WHERE is_archived = 0 ORDER BY sort_order, name')
    .map((r: {
      id: number
      sku: string
      name: string
      description: string
      price: number
      image_ref: string | null
      badge: string | null
      is_archived: number
      is_available: number
    }) => ({
      id: String(r.id),
      code: r.sku,
      name: r.name,
      description: r.description,
      price: r.price,
      image: r.image_ref ?? '/assets/food-placeholder.svg',
      badge: r.badge,
      categories: [],
      tags: [],
      modifiers: [],
    }))
  return rows
}

export function getProductsForAdmin(_token: string | null): ProductView[] {
  // requireMenuManage(token)
  const rows = sqliteAdapter
    .query(`SELECT p.id, p.sku, p.name, p.description, p.category_id, p.price, p.cost_price, p.image_ref, p.badge, p.is_available, p.stock_tracked, p.stock_qty, p.is_archived, p.sort_order, p.created_at, p.updated_at FROM products p WHERE ${productWhereArchived(false)} ORDER BY p.sort_order, p.name`)
    .map((r: {
      id: number
      sku: string
      name: string
      description: string | null
      category_id: number
      price: number
      cost_price: number
      image_ref: string | null
      badge: string | null
      is_available: number
      stock_tracked: number
      stock_qty: number
      is_archived: number
      sort_order: number
      created_at: string
      updated_at: string
    }) => {
      const catMap: Record<number, string> = loadCategoryMap(sqliteAdapter.query)
      return {
        id: r.id,
        sku: r.sku,
        name: r.name,
        description: r.description ?? '',
        categoryKey: catMap[r.category_id] ?? 'all',
        price: r.price,
        costPrice: r.cost_price,
        imageRef: r.image_ref ?? null,
        badge: r.badge ?? null,
        isAvailable: r.is_available === 1,
        stockTracked: r.stock_tracked === 1,
        stockQty: r.stock_qty,
        isArchived: r.is_archived === 1,
        sortOrder: r.sort_order,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }
    })
  return rows
}

export function getArchivedProducts(_token: string | null): ProductView[] {
  // requireMenuManage(token)
  const rows = sqliteAdapter
    .query(`SELECT p.id, p.sku, p.name, p.description, p.category_id, p.price, p.cost_price, p.image_ref, p.badge, p.is_available, p.stock_tracked, p.stock_qty, p.is_archived, p.sort_order, p.created_at, p.updated_at FROM products p WHERE ${productWhereArchived(true)} ORDER BY p.sort_order, p.name`)
    .map((r: {
      id: number
      sku: string
      name: string
      description: string | null
      category_id: number
      price: number
      cost_price: number
      image_ref: string | null
      badge: string | null
      is_available: number
      stock_tracked: number
      stock_qty: number
      is_archived: number
      sort_order: number
      created_at: string
      updated_at: string
    }) => {
      const catMap: Record<number, string> = loadCategoryMap(sqliteAdapter.query)
      return {
        id: r.id,
        sku: r.sku,
        name: r.name,
        description: r.description ?? '',
        categoryKey: catMap[r.category_id] ?? 'all',
        price: r.price,
        costPrice: r.cost_price,
        imageRef: r.image_ref ?? null,
        badge: r.badge ?? null,
        isAvailable: r.is_available === 1,
        stockTracked: r.stock_tracked === 1,
        stockQty: r.stock_qty,
        isArchived: r.is_archived === 1,
        sortOrder: r.sort_order,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }
    })
  return rows
}

/* ------------------------------------------------------------------- */
/* Mutations - create / update / archive / restore / permanent delete    */

export function createProduct(
  _token: string | null,
  input: {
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
  },
  actor: ActorContext,
): ProductView {
  // requireMenuManage(token)
  // validate SKU uniqueness
  const existing = sqliteAdapter.queryOne('SELECT id FROM products WHERE sku = ?', [input.sku])
  if (existing) {
    throw new AppError('VALIDATION_ERROR', `Product with SKU ${input.sku} already exists.`)
  }
  // resolve category id from key
  const catRow = sqliteAdapter.queryOne('SELECT id FROM product_categories WHERE key = ?', [input.categoryKey])
  if (!catRow) {
    throw new AppError('VALIDATION_ERROR', `Category ${input.categoryKey} does not exist.`)
  }
  const catId = catRow.id
  const price = input.price ?? 0
  const costPrice = input.costPrice ?? 0
  const isAvailable = input.isAvailable ?? true
  const stockTracked = input.stockTracked ?? false
  const stockQty = input.stockQty ?? 0
  const tagsJson = input.tags && input.tags.length > 0 ? JSON.stringify(input.tags) : '[]'
  const modifiersJson = input.modifiers && input.modifiers.length > 0 ? JSON.stringify(input.modifiers) : '[]'
  const result = sqliteAdapter.execute(
    'INSERT INTO products (sku, name, description, category_id, price, cost_price, image_ref, badge, tags_json, modifiers_json, is_available, stock_tracked, stock_qty, is_archived, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, datetime("now"), datetime("now"))',
    [input.sku, input.name, input.description ?? null, catId, price, costPrice, input.imageRef ?? null, input.badge ?? null, tagsJson, modifiersJson, isAvailable ? 1 : 0, stockTracked ? 1 : 0, stockQty],
  )
  recordAudit({
    userId: actor.userId,
    action: 'product.create',
    module: 'menu_management',
    recordRef: `product:${input.sku}`,
    after_json: {
      sku: input.sku,
      name: input.name,
      categoryKey: input.categoryKey,
      price,
      isAvailable,
    },
  })
  return {
    id: Number(result.lastInsertRowid),
    sku: input.sku,
    name: input.name,
    description: input.description ?? '',
    categoryKey: input.categoryKey,
    price,
    costPrice,
    imageRef: input.imageRef ?? null,
    badge: input.badge ?? null,
    tags: input.tags ?? [],
    modifiers: input.modifiers ?? [],
    isAvailable,
    stockTracked,
    stockQty: stockQty ?? 0,
    isArchived: false,
    sortOrder: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export function updateProduct(
  _token: string | null,
  productId: number,
  input: {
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
  },
  actor: ActorContext,
): ProductView {
  // requireMenuManage(token)
  // verify product exists and not archived (archive via separate function)
  const existing = sqliteAdapter.queryOne(
    'SELECT id, sku, name, description, category_id, price, cost_price, image_ref, badge, is_available, stock_tracked, stock_qty, is_archived FROM products WHERE id = ?',
    [productId],
  )
  if (!existing) {
    throw new AppError('NOT_FOUND', `Product ${productId} not found.`)
  }
  // build dynamic update fields
  const sets: string[] = []
  const params: (string | number | null)[] = []
  if (input.name !== undefined) {
    sets.push('name = ?')
    params.push(input.name)
  }
  if (input.description !== undefined) {
    sets.push('description = ?')
    params.push(input.description ?? null)
  }
  if (input.categoryKey !== undefined) {
    const catRow = sqliteAdapter.queryOne('SELECT id FROM product_categories WHERE key = ?', [input.categoryKey])
    if (!catRow) {
      throw new AppError('VALIDATION_ERROR', `Category ${input.categoryKey} does not exist.`)
    }
    sets.push('category_id = ?')
    params.push(catRow.id)
  }
  if (input.price !== undefined) {
    sets.push('price = ?')
    params.push(input.price)
  }
  if (input.costPrice !== undefined) {
    sets.push('cost_price = ?')
    params.push(input.costPrice)
  }
  if (input.imageRef !== undefined) {
    sets.push('image_ref = ?')
    params.push(input.imageRef ?? null)
  }
  if (input.badge !== undefined) {
    sets.push('badge = ?')
    params.push(input.badge ?? null)
  }
  if (input.tags !== undefined) {
    sets.push('tags_json = ?')
    params.push(input.tags && input.tags.length > 0 ? JSON.stringify(input.tags) : '[]')
  }
  if (input.modifiers !== undefined) {
    sets.push('modifiers_json = ?')
    params.push(input.modifiers && input.modifiers.length > 0 ? JSON.stringify(input.modifiers) : '[]')
  }
  if (input.isAvailable !== undefined) {
    sets.push('is_available = ?')
    params.push(input.isAvailable ? 1 : 0)
  }
  if (input.stockTracked !== undefined) {
    sets.push('stock_tracked = ?')
    params.push(input.stockTracked ? 1 : 0)
  }
  if (input.stockQty !== undefined) {
    sets.push('stock_qty = ?')
    params.push(input.stockQty)
  }
  sets.push('updated_at = datetime("now")')
  params.push(productId)

  const sql = `UPDATE products SET ${sets.join(', ')} WHERE id = ?`
  sqliteAdapter.execute(sql, params)

  recordAudit({
    userId: actor.userId,
    action: 'product.update',
    module: 'menu_management',
    recordRef: `product:${productId}`,
    before_json: {
      sku: existing.sku,
      name: existing.name,
      price: existing.price,
      isAvailable: existing.is_available === 1,
    },
    after_json: {
      sku: existing.sku,
      name: input.name ?? existing.name,
      price: input.price ?? existing.price,
      isAvailable: input.isAvailable ?? existing.is_available === 1,
    },
  })

  const catMap: Record<number, string> = loadCategoryMap(sqliteAdapter.query)
  return {
    id: existing.id,
    sku: existing.sku,
    name: input.name ?? existing.name,
    description: input.description ?? existing.description ?? '',
    categoryKey: input.categoryKey ?? (catMap[existing.category_id] ?? 'all'),
    price: input.price ?? existing.price,
    costPrice: input.costPrice ?? existing.cost_price,
    imageRef: input.imageRef ?? existing.image_ref ?? null,
    badge: input.badge ?? existing.badge ?? null,
    isAvailable: input.isAvailable ?? existing.is_available === 1,
    stockTracked: input.stockTracked ?? existing.stock_tracked === 1,
    stockQty: input.stockQty ?? existing.stock_qty,
    isArchived: existing.is_archived === 1,
    sortOrder: existing.sort_order,
    createdAt: existing.created_at,
    updatedAt: new Date().toISOString(),
  }
}

export function archiveProduct(
  _token: string | null,
  productId: number,
  actor: ActorContext,
): { archived: boolean; message: string } {
  // requireMenuManage(token)
  // verify exists
  const existing = sqliteAdapter.queryOne('SELECT id, name, sku FROM products WHERE id = ?', [productId])
  if (!existing) {
    throw new AppError('NOT_FOUND', `Product ${productId} not found.`)
  }
  // check if any open orders reference this product name
  const openOrders = sqliteAdapter.query(`SELECT COUNT(*) AS count FROM order_lines ol JOIN table_orders o ON ol.order_id = o.id WHERE o.status IN ("new","preparing","ready") AND ol.name = ?`, [existing.name])
  const hasOpenRefs = (openOrders[0]?.count ?? 0) > 0

  sqliteAdapter.execute('UPDATE products SET is_archived = 1 WHERE id = ?', [productId])

  recordAudit({
    userId: actor.userId,
    action: 'product.archive',
    module: 'menu_management',
    recordRef: `product:${productId}`,
    before_json: { sku: existing.sku, name: existing.name },
    after_json: { sku: existing.sku, name: existing.name, isArchived: true },
  })

  const msg = hasOpenRefs
    ? `Product "${existing.name}" archived. It will be hidden from POS but retains order history references.`
    : `Product "${existing.name}" archived successfully.`
  return { archived: true, message: msg }
}

export function restoreProduct(
  _token: string | null,
  productId: number,
  actor: ActorContext,
): { restored: boolean; message: string } {
  // requireMenuManage(token)
  const existing = sqliteAdapter.queryOne('SELECT id, name, sku, is_archived FROM products WHERE id = ?', [productId])
  if (!existing) {
    throw new AppError('NOT_FOUND', `Product ${productId} not found.`)
  }
  if (existing.is_archived !== 1) {
    return { restored: false, message: `Product "${existing.name}" is not archived.` }
  }
  sqliteAdapter.execute('UPDATE products SET is_archived = 0 WHERE id = ?', [productId])

  recordAudit({
    userId: actor.userId,
    action: 'product.restore',
    module: 'menu_management',
    recordRef: `product:${productId}`,
    before_json: { sku: existing.sku, name: existing.name, isArchived: true },
    after_json: { sku: existing.sku, name: existing.name, isArchived: false },
  })
  return { restored: true, message: `Product "${existing.name}" restored successfully.` }
}

export function permanentDeleteProduct(
  _token: string | null,
  productId: number,
  actor: ActorContext,
): { deleted: boolean; message: string } {
  // requireMenuManage(token)
  // only allow if no order history references the product name
  const existing = sqliteAdapter.queryOne('SELECT id, name FROM products WHERE id = ?', [productId])
  if (!existing) {
    throw new AppError('NOT_FOUND', `Product ${productId} not found.`)
  }
  const refs = sqliteAdapter.query(`SELECT COUNT(*) AS count FROM order_lines ol JOIN table_orders o ON ol.order_id = o.id WHERE o.status IN ("new","preparing","ready") AND ol.name = ?`, [existing.name])
  const hasRefs = (refs[0]?.count ?? 0) > 0
  if (hasRefs) {
    throw new AppError('VALIDATION_ERROR', `Cannot permanently delete "${existing.name}": order lines still reference it. Archive it instead.`)
  }
  sqliteAdapter.execute('DELETE FROM products WHERE id = ?', [productId])

  recordAudit({
    userId: actor.userId,
    action: 'product.permanent_delete',
    module: 'menu_management',
    recordRef: `product:${productId}`,
    before_json: { sku: existing.sku, name: existing.name },
  })
  return { deleted: true, message: `Product "${existing.name}" permanently deleted.` }
}

/* ------------------------------------------------------------------- */
/* Category management                                                   */

export function createCategory(
  _token: string | null,
  input: {
    key: string
    name: string
    description?: string
  },
  actor: ActorContext,
): CategoryView {
  // requireMenuManage(token)
  // validate key uniqueness
  const existing = sqliteAdapter.queryOne('SELECT id FROM product_categories WHERE key = ?', [input.key])
  if (existing) {
    throw new AppError('VALIDATION_ERROR', `Category key ${input.key} already exists.`)
  }
  sqliteAdapter.execute(
    'INSERT INTO product_categories (key, name, description, sort_order, is_archived, created_at, updated_at) VALUES (?, ?, ?, 0, 0, datetime("now"), datetime("now"))',
    [input.key, input.name, input.description ?? null],
  )

  recordAudit({
    userId: actor.userId,
    action: 'category.create',
    module: 'menu_management',
    recordRef: `category:${input.key}`,
    after_json: { key: input.key, name: input.name, description: input.description ?? null },
  })
  return {
    id: 0,
    key: input.key,
    name: input.name,
    description: input.description ?? null,
    sortOrder: 0,
    isArchived: false,
  }
}

export function updateCategory(
  _token: string | null,
  categoryId: number,
  input: {
    name?: string
    description?: string
  },
  actor: ActorContext,
): CategoryView {
  // requireMenuManage(token)
  // verify exists
  const existing = sqliteAdapter.queryOne('SELECT id, key, name, description FROM product_categories WHERE id = ?', [categoryId])
  if (!existing) {
    throw new AppError('NOT_FOUND', `Category ${categoryId} not found.`)
  }
  const sets: string[] = []
  const params: (string | null)[] = []
  if (input.name !== undefined) {
    sets.push('name = ?')
    params.push(input.name)
  }
  if (input.description !== undefined) {
    sets.push('description = ?')
    params.push(input.description ?? null)
  }
  sets.push('updated_at = datetime("now")')
  params.push(categoryId)

  const sql = `UPDATE product_categories SET ${sets.join(', ')} WHERE id = ?`
  sqliteAdapter.execute(sql, params)

  recordAudit({
    userId: actor.userId,
    action: 'category.update',
    module: 'menu_management',
    recordRef: `category:${categoryId}`,
    before_json: { key: existing.key, name: existing.name, description: existing.description },
    after_json: { key: existing.key, name: input.name ?? existing.name, description: input.description ?? existing.description },
  })
  return {
    id: existing.id,
    key: existing.key,
    name: input.name ?? existing.name,
    description: input.description ?? existing.description,
    sortOrder: existing.sort_order,
    isArchived: existing.is_archived === 1,
  }
}

export function archiveCategory(
  _token: string | null,
  categoryId: number,
  actor: ActorContext,
): { archived: boolean; message: string } {
  // requireMenuManage(token)
  // verify exists and no products assigned
  const catRow = sqliteAdapter.queryOne(
    `SELECT pc.id, pc.name, (SELECT COUNT(*) FROM products p WHERE p.category_id = pc.id AND p.is_archived = 0) AS productCount FROM product_categories pc WHERE pc.id = ?`,
    [categoryId],
  )
  if (!catRow) {
    throw new AppError('NOT_FOUND', `Category ${categoryId} not found.`)
  }
  if (catRow.productCount > 0) {
    throw new AppError('VALIDATION_ERROR', `Cannot archive category "${catRow.name}": ${catRow.productCount} product(s) are assigned. Reassign or archive those products first.`)
  }
  sqliteAdapter.execute('UPDATE product_categories SET is_archived = 1 WHERE id = ?', [categoryId])

  recordAudit({
    userId: actor.userId,
    action: 'category.archive',
    module: 'menu_management',
    recordRef: `category:${categoryId}`,
    before_json: { key: catRow.key, name: catRow.name },
    after_json: { key: catRow.key, name: catRow.name, isArchived: true },
  })
  return { archived: true, message: `Category "${catRow.name}" archived successfully.` }
}

export function restoreCategory(
  _token: string | null,
  categoryId: number,
  actor: ActorContext,
): { restored: boolean; message: string } {
  // requireMenuManage(token)
  const existing = sqliteAdapter.queryOne('SELECT id, key, name, is_archived FROM product_categories WHERE id = ?', [categoryId])
  if (!existing) {
    throw new AppError('NOT_FOUND', `Category ${categoryId} not found.`)
  }
  if (existing.is_archived !== 1) {
    return { restored: false, message: `Product "${existing.name}" is not archived.` }
  }
  // check for active products
  const activeCount = sqliteAdapter.queryOne(`SELECT COUNT(*) AS count FROM products p WHERE p.category_id = ? AND p.is_archived = 0`, [existing.id])
  if ((activeCount?.count ?? 0) > 0) {
    return { restored: false, message: `Cannot restore category "${existing.name}": ${activeCount?.count} product(s) are currently active in it.` }
  }
  sqliteAdapter.execute('UPDATE product_categories SET is_archived = 0 WHERE id = ?', [categoryId])

  recordAudit({
    userId: actor.userId,
    action: 'category.restore',
    module: 'menu_management',
    recordRef: `category:${categoryId}`,
    before_json: { key: existing.key, name: existing.name, isArchived: true },
    after_json: { key: existing.key, name: existing.name, isArchived: false },
  })
  return { restored: true, message: `Category "${existing.name}" restored successfully.` }
}

export function permanentDeleteCategory(
  _token: string | null,
  categoryId: number,
  actor: ActorContext,
): { deleted: boolean; message: string } {
  // requireMenuManage(token)
  const existing = sqliteAdapter.queryOne('SELECT id, key, name FROM product_categories WHERE id = ?', [categoryId])
  if (!existing) {
    throw new AppError('NOT_FOUND', `Category ${categoryId} not found.`)
  }
  // block if products assigned
  const assigned = sqliteAdapter.queryOne(`SELECT COUNT(*) AS count FROM products p WHERE p.category_id = ?`, [existing.id])
  if ((assigned?.count ?? 0) > 0) {
    throw new AppError('VALIDATION_ERROR', `Cannot permanently delete category "${existing.name}": ${assigned?.count} product(s) are assigned to it.`)
  }
  sqliteAdapter.execute('DELETE FROM product_categories WHERE id = ?', [categoryId])

  recordAudit({
    userId: actor.userId,
    action: 'category.permanent_delete',
    module: 'menu_management',
    recordRef: `category:${categoryId}`,
    before_json: { key: existing.key, name: existing.name },
  })
  return { deleted: true, message: `Category "${existing.name}" permanently deleted.` }
}
