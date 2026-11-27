/** Demo formatter only. Real billing rules are intentionally not implemented here. */
export function formatLkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
