import type { PosSaleRecord } from '../../types/electron-api'

/**
 * Bills completed on this terminal, kept locally so a scanned barcode can open
 * the bill again (reprint, inspection) without going back to the server.
 * The database remains the source of truth for reporting.
 */
const STORAGE_KEY = 'lankaserve.pos.bill-archive'
const MAX_BILLS = 200

export function readBillArchive(): PosSaleRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as PosSaleRecord[]) : []
  } catch {
    return []
  }
}

export function archiveBill(sale: PosSaleRecord): void {
  try {
    const next = [sale, ...readBillArchive().filter((entry) => entry.id !== sale.id)].slice(0, MAX_BILLS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // A full or unavailable localStorage must never break a completed sale.
  }
}

export function findArchivedBill(barcode: string): PosSaleRecord | null {
  const needle = barcode.trim().toUpperCase()
  if (!needle) return null
  const match = readBillArchive().find(
    (entry) =>
      (entry.barcode ?? '').toUpperCase() === needle ||
      entry.receiptNo.toUpperCase() === needle,
  )
  return match ?? null
}
