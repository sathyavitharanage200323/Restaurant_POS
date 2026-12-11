/**
 * Money crosses the database boundary as whole cents and crosses the IPC
 * boundary as rupees, because every screen works in rupees.
 *
 * Keep the conversion in one place: a stray multiplication in a service is
 * how a Rs. 1,250 bill becomes Rs. 125,000.
 */

/** Rupees to the integer cents stored in SQLite. */
export function toCents(rupees: number): number {
  return Math.round(rupees * 100)
}

/** Integer cents from SQLite to the rupees the renderer expects. */
export function toRupees(cents: number): number {
  return cents / 100
}
