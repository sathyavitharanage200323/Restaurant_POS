import { nextCounter } from './counters-service'
import { getSettings } from './settings-service'

/**
 * Document numbers look like BR1-TERM-01-000001: branch code, terminal id and
 * a zero-padded sequence from the counters table. Clock-free, so two sales in
 * the same millisecond cannot collide.
 */

function segment(value: unknown, fallback: string): string {
  const text = typeof value === 'string' ? value.trim().toUpperCase() : ''
  const cleaned = text.replace(/[^A-Z0-9-]/g, '')
  return cleaned || fallback
}

function format(kind: 'receipt' | 'table_order'): string {
  const settings = getSettings()
  const branch = segment(settings['branch.code'], 'BR1')
  const terminal = segment(settings['terminal.id'], 'TERM-01')
  const sequence = nextCounter(kind)
  return `${branch}-${terminal}-${String(sequence).padStart(6, '0')}`
}

export function nextReceiptNo(): string {
  return format('receipt')
}

export function nextOrderNo(): string {
  return format('table_order')
}
