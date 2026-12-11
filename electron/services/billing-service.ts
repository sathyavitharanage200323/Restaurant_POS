import { getSettings, type SettingsMap } from './settings-service'

/**
 * The single source of truth for what a bill costs.
 *
 * The renderer sends its own totals for display, but the main process
 * recomputes them from the lines and the saved settings and refuses a sale
 * whose total does not match. This mirrors the order of operations in
 * src/features/pos/hooks/usePosOrder.ts exactly:
 *
 *   subtotal -> service charge -> tax -> loyalty discount -> cash rounding
 *
 * Loyalty is deliberately zero: the till shows a zero rate and the backend
 * does not accept a discount from the screen.
 */

export type CashRounding = 'none' | 'up' | 'down' | 'nearest'

export interface BillingLine {
  unitPrice: number
  quantity: number
}

export interface BillingTotals {
  subtotal: number
  serviceCharge: number
  taxAmount: number
  discountAmount: number
  total: number
}

export const LOYALTY_REWARD_RATE = 0

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function applyCashRounding(value: number, mode: CashRounding): number {
  if (mode === 'up') return Math.ceil(value)
  if (mode === 'down') return Math.floor(value)
  if (mode === 'nearest') return Math.round(value)
  return round2(value)
}

function numberSetting(settings: SettingsMap, key: string): number {
  const value = settings[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function roundingSetting(settings: SettingsMap): CashRounding {
  const value = String(settings['billing.cashRounding'] ?? 'none')
  return value === 'up' || value === 'down' || value === 'nearest' ? value : 'none'
}

export function computeBillingTotals(
  lines: BillingLine[],
  settings: SettingsMap = getSettings(),
): BillingTotals {
  const subtotal = round2(
    lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
  )

  const serviceCharge = settings['billing.serviceChargeEnabled'] === true
    ? round2(subtotal * (numberSetting(settings, 'billing.serviceChargeRate') / 100))
    : 0

  const taxAmount = settings['billing.taxEnabled'] === true
    ? round2(subtotal * (numberSetting(settings, 'billing.taxRate') / 100))
    : 0

  const discountAmount = round2(subtotal * LOYALTY_REWARD_RATE)
  const payable = subtotal + serviceCharge + taxAmount - discountAmount

  return {
    subtotal,
    serviceCharge,
    taxAmount,
    discountAmount,
    total: round2(applyCashRounding(Math.max(0, payable), roundingSetting(settings))),
  }
}

/** True when the screen's total matches the one computed here. */
export function totalsMatch(screenTotal: number, computed: BillingTotals): boolean {
  return Math.abs(round2(screenTotal) - computed.total) < 0.005
}
