import type {
  DiningTableRecord,
  OrderLineRecord,
  ServiceStatus,
  TableOrderRecord,
  TableStatus,
} from './types'

export const TABLE_STATUSES: TableStatus[] = ['available', 'occupied', 'reserved', 'cleaning']

export const STATUS_LABELS: Record<TableStatus, string> = {
  available: 'Available',
  occupied: 'Occupied',
  reserved: 'Reserved',
  cleaning: 'Cleaning',
}

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  free: 'Free',
  occupied: 'Occupied',
  ordered: 'Ordered',
  bill_printed: 'Bill Printed',
  paid: 'Paid',
  reserved: 'Reserved',
  cleaning: 'Cleaning',
}

/**
 * DIN-02: derive the seven service states from the four persisted physical
 * states plus the active order. Presentation-only; never stored.
 */
export function serviceStatusFor(
  table: Pick<DiningTableRecord, 'status'>,
  activeOrder: TableOrderRecord | undefined,
): ServiceStatus {
  if (table.status === 'cleaning') return 'cleaning'
  if (table.status === 'reserved') return 'reserved'
  if (table.status === 'available') return 'free'
  if (!activeOrder) return 'occupied'
  if (activeOrder.status === 'completed' && activeOrder.paymentStatus === 'paid') return 'paid'
  if (activeOrder.billPrintedAt) return 'bill_printed'
  if (activeOrder.lines.length > 0) return 'ordered'
  return 'occupied'
}

export function formatCurrency(value: number): string {
  return `Rs. ${value.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

// SQLite writes datetime('now') as "2026-01-31 10:20:30" in UTC with no zone
// marker, so the screen used to read it as local time and showed clocks 5h30m
// out in Sri Lanka. A bare database timestamp is UTC; anything else (ISO with Z
// or an offset) is already unambiguous and left alone.
const DB_TIMESTAMP = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/

export function parseDbTime(value: string): Date {
  if (DB_TIMESTAMP.test(value)) {
    return new Date(`${value.replace(' ', 'T')}Z`)
  }
  return new Date(value)
}

export function formatTime(value: string): string {
  const date = parseDbTime(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

export function formatDateTime(value: string): string {
  const date = parseDbTime(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatElapsed(value: string | null): string {
  if (!value) return '—'
  const started = parseDbTime(value).getTime()
  if (Number.isNaN(started)) return '—'
  const minutes = Math.max(0, Math.floor((Date.now() - started) / 60000))
  if (minutes < 60) return `${minutes}m`
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

export function orderSubtotal(order: TableOrderRecord): number {
  return order.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0)
}

export function orderTotal(order: TableOrderRecord): number {
  return Math.max(
    0,
    orderSubtotal(order) + order.serviceCharge + order.taxAmount - order.discountAmount,
  )
}

export function lineTotal(line: OrderLineRecord): number {
  return line.unitPrice * line.quantity
}

export function activityLabel(action: string): string {
  const labels: Record<string, string> = {
    status_change: 'Status changed',
    table_created: 'Table added',
    table_updated: 'Table updated',
    table_deleted: 'Table removed',
    layout_saved: 'Layout saved',
    reservation_created: 'Reservation added',
    reservation_assigned: 'Reservation assigned',
    reservation_moved: 'Reservation moved',
    reservation_seated: 'Guest seated',
    reservation_cancelled: 'Reservation cancelled',
    order_opened: 'Order opened',
    order_closed: 'Order closed',
    order_reopened: 'Order reopened',
    transfer_out: 'Order transferred out',
    transfer_in: 'Order transferred in',
    table_merged: 'Tables merged',
    table_unmerged: 'Tables unmerged',
    bill_split: 'Bill split',
    bill_printed: 'Bill printed',
    order_completed: 'Order completed',
    waiter_assigned: 'Waiter assigned',
    guest_count_updated: 'Guest count updated',
  }
  return labels[action] ?? action.replace(/_/g, ' ')
}

export function dateInputValue(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function initialTimeSelection(): string {
  const rounded = new Date(Date.now() + 30 * 60000)
  rounded.setMinutes(Math.ceil(rounded.getMinutes() / 30) * 30, 0, 0)
  const local = new Date(rounded.getTime() - rounded.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 16)
}

export function chairPositions(shape: string, seats: number): Array<{ x: number; y: number }> {
  const count = Math.min(seats, 8)
  const positions: Record<string, Array<{ x: number; y: number }>> = {
    round: [
      { x: 50, y: -2 },
      { x: 88, y: 28 },
      { x: 76, y: 88 },
      { x: 24, y: 88 },
      { x: 12, y: 28 },
      { x: 50, y: 8 },
      { x: 8, y: 62 },
      { x: 92, y: 62 },
    ],
    square: [
      { x: 50, y: -2 },
      { x: 92, y: 24 },
      { x: 92, y: 76 },
      { x: 50, y: 102 },
      { x: 8, y: 76 },
      { x: 8, y: 24 },
      { x: 26, y: -2 },
      { x: 74, y: 102 },
    ],
    rectangle: [
      { x: 50, y: -2 },
      { x: 88, y: 20 },
      { x: 88, y: 80 },
      { x: 50, y: 102 },
      { x: 12, y: 80 },
      { x: 12, y: 20 },
      { x: 26, y: -2 },
      { x: 74, y: 102 },
    ],
  }
  return (positions[shape] ?? positions.round).slice(0, count)
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}
