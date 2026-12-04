import { formatLkr } from '../../../utils/currency'
import type { BillTotals } from '../types'

interface BillSummaryProps {
  totals: BillTotals
  serviceChargeLabel?: string
  taxLabel?: string
}

interface SummaryRowProps {
  label: string
  value: string
  tone?: 'default' | 'discount' | 'total'
  note?: string
}

function SummaryRow({ label, value, tone = 'default', note }: SummaryRowProps) {
  return (
    <div className={`summary-row is-${tone}`}>
      <span>
        {label}
        {note ? <small>{note}</small> : null}
      </span>
      <strong>{value}</strong>
    </div>
  )
}

export function BillSummary({ totals, serviceChargeLabel = 'Service', taxLabel = 'Tax' }: BillSummaryProps) {
  return (
    <section className="ledger-section bill-summary" aria-label="Bill summary">
      <div className="summary-title">
        <span>Bill Summary</span>
        <small>From billing settings</small>
      </div>
      <SummaryRow label="Subtotal" value={formatLkr(totals.subtotal)} />
      <SummaryRow
        label="Service Charge"
        note={serviceChargeLabel}
        value={formatLkr(totals.serviceCharge)}
      />
      <SummaryRow
        label="Government Tax"
        note={taxLabel}
        value={formatLkr(totals.governmentTax)}
      />
      <SummaryRow
        label="Discount / Loyalty"
        value={totals.loyaltyReward > 0 ? `- ${formatLkr(totals.loyaltyReward)}` : formatLkr(0)}
        tone={totals.loyaltyReward > 0 ? 'discount' : 'default'}
      />
      <SummaryRow label="Total" value={formatLkr(totals.payable)} tone="total" />
    </section>
  )
}
