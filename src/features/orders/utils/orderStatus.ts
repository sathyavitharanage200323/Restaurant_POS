import type { OrderStatus } from '../types'

export const STATUS_TIMELINE: OrderStatus[] = ['New', 'Preparing', 'Ready', 'Completed']

export function isTerminalStatus(status: OrderStatus): boolean {
  return status === 'Cancelled' || status === 'Refunded' || status === 'Completed'
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  if (status === 'New') return 'Preparing'
  if (status === 'Preparing') return 'Ready'
  if (status === 'Ready') return 'Completed'
  if (status === 'Completed') return 'Refunded'
  return null
}

export function statusClass(status: OrderStatus): string {
  return `is-${status.toLowerCase()}`
}

export function statusTone(status: OrderStatus): string {
  if (status === 'New') return 'info'
  if (status === 'Preparing') return 'warning'
  if (status === 'Ready' || status === 'Completed') return 'success'
  return 'danger'
}
