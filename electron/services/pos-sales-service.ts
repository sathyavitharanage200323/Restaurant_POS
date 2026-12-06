import { recordAudit } from './audit-service'
import { sqliteAdapter } from './database-adapter'
import { AppError } from './error-handling'
import { requirePermission as requireContextPermission, type ActorContext } from './rbac-service'

export interface PosSaleLineInput {
  productId?: string
  name: string
  unitPrice: number
  quantity: number
  modifiers?: string[]
}

export interface CreatePosSaleInput {
  orderType: string
  paymentMethod: 'cash' | 'lanka-qr' | 'card'
  subtotal: number
  serviceCharge: number
  taxAmount: number
  discountAmount: number
  total: number
  tenderedAmount?: number
  paymentReference?: string
  terminalId?: string
  note?: string
  lines: PosSaleLineInput[]
}

export interface PosSaleRecord {
  id: number
  receiptNo: string
  orderType: string
  paymentMethod: string
  paymentStatus: string
  subtotal: number
  serviceCharge: number
  taxAmount: number
  discountAmount: number
  total: number
  tenderedAmount: number
  changeAmount: number
  paymentReference: string | null
  terminalId: string | null
  cashierName: string | null
  createdAt: string
  lines: Array<{
    name: string
    unitPrice: number
    quantity: number
    modifiers: string[]
    lineTotal: number
  }>
}

function asString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError('VALIDATION_ERROR', `${field} is required.`)
  }
  return value.trim()
}

function asNumber(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new AppError('VALIDATION_ERROR', `${field} must be a valid number.`)
  }
  return value
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

function makeReceiptNo(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const rand = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `POS-${y}${m}${day}-${Date.now().toString().slice(-5)}${rand.slice(0, 2)}`
}

export function createPosSale(inputRaw: unknown, actor: ActorContext): PosSaleRecord {
  requireContextPermission(actor, 'pos.access')
  if (typeof inputRaw !== 'object' || inputRaw === null || Array.isArray(inputRaw)) {
    throw new AppError('VALIDATION_ERROR', 'Invalid sale payload.')
  }
  const input = inputRaw as Record<string, unknown>

  const orderType = asString(input.orderType, 'Order type')
  const paymentMethod = asString(input.paymentMethod, 'Payment method')
  if (!['cash', 'lanka-qr', 'card'].includes(paymentMethod)) {
    throw new AppError('VALIDATION_ERROR', 'Unsupported payment method.')
  }

  const subtotal = round2(asNumber(input.subtotal, 'Subtotal'))
  const serviceCharge = round2(asNumber(input.serviceCharge, 'Service charge'))
  const taxAmount = round2(asNumber(input.taxAmount, 'Tax amount'))
  const discountAmount = round2(asNumber(input.discountAmount, 'Discount amount'))
  const total = round2(asNumber(input.total, 'Total'))
  if (total <= 0) throw new AppError('VALIDATION_ERROR', 'Total must be greater than zero.')

  const tenderedAmount = round2(asNumber(input.tenderedAmount ?? (paymentMethod === 'cash' ? 0 : total), 'Tendered amount'))
  if (paymentMethod === 'cash' && tenderedAmount < total) {
    throw new AppError('VALIDATION_ERROR', 'Cash tendered is less than total payable.')
  }
  const changeAmount = paymentMethod === 'cash' ? round2(Math.max(0, tenderedAmount - total)) : 0
  const paymentReference = typeof input.paymentReference === 'string' && input.paymentReference.trim() ? input.paymentReference.trim() : null
  if (paymentMethod !== 'cash' && !paymentReference) {
    // allow empty for MVP, but better to capture; keep soft
  }

  const terminalId = typeof input.terminalId === 'string' && input.terminalId.trim() ? input.terminalId.trim() : null
  const note = typeof input.note === 'string' && input.note.trim() ? input.note.trim() : null

  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    throw new AppError('VALIDATION_ERROR', 'Sale must have at least one line.')
  }
  const lines = input.lines.map((raw, index) => {
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
      throw new AppError('VALIDATION_ERROR', 'Invalid sale line.')
    }
    const line = raw as Record<string, unknown>
    const name = asString(line.name, 'Line name')
    const unitPrice = round2(asNumber(line.unitPrice, 'Line unit price'))
    const quantity = Math.trunc(asNumber(line.quantity, 'Line quantity'))
    if (quantity <= 0) throw new AppError('VALIDATION_ERROR', 'Line quantity must be greater than zero.')
    const modifiers = Array.isArray(line.modifiers) ? line.modifiers.filter((m): m is string => typeof m === 'string' && m.trim().length > 0) : []
    const productId = typeof line.productId === 'string' && line.productId.trim() ? line.productId.trim() : null
    return {
      productId,
      name,
      unitPrice,
      quantity,
      modifiers,
      lineTotal: round2(unitPrice * quantity),
      sortOrder: index,
    }
  })

  const receiptNo = makeReceiptNo()
  const userRow = sqliteAdapter.queryOne<{ full_name: string | null; username: string }>(
    'SELECT full_name, username FROM users WHERE id = ?',
    [actor.userId],
  )
  const cashierName = userRow?.full_name ?? userRow?.username ?? null

  const sale = sqliteAdapter.transaction(() => {
    const inserted = sqliteAdapter.execute(
      `INSERT INTO pos_sales (
        receipt_no, order_type, payment_method, payment_status, subtotal, service_charge,
        tax_amount, discount_amount, total, tendered_amount, change_amount, payment_reference,
        terminal_id, cashier_user_id, cashier_name, note
      ) VALUES (?, ?, ?, 'paid', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [receiptNo, orderType, paymentMethod, subtotal, serviceCharge, taxAmount, discountAmount, total, tenderedAmount, changeAmount, paymentReference, terminalId, actor.userId ?? null, cashierName, note],
    )
    const saleId = Number(inserted.lastInsertRowid)
    for (const line of lines) {
      sqliteAdapter.execute(
        `INSERT INTO pos_sale_lines (sale_id, product_id, name, unit_price, quantity, modifiers_json, line_total, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [saleId, line.productId, line.name, line.unitPrice, line.quantity, JSON.stringify(line.modifiers), line.lineTotal, line.sortOrder],
      )
    }
    return saleId
  })

  recordAudit({
    userId: actor.userId,
    action: 'pos.sale.completed',
    module: 'pos',
    recordRef: String(sale),
    after: { receiptNo, total, paymentMethod },
  })

  return {
    id: sale,
    receiptNo,
    orderType,
    paymentMethod,
    paymentStatus: 'paid',
    subtotal,
    serviceCharge,
    taxAmount,
    discountAmount,
    total,
    tenderedAmount,
    changeAmount,
    paymentReference,
    terminalId,
    cashierName,
    createdAt: new Date().toISOString(),
    lines: lines.map((l) => ({ name: l.name, unitPrice: l.unitPrice, quantity: l.quantity, modifiers: l.modifiers, lineTotal: l.lineTotal })),
  }
}
