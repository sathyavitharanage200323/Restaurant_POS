import { formatLkr } from '../../../utils/currency'
import { DEMO_CONFIG } from '../data/sampleData'
import type { BillTotals } from '../types'

interface BillSummaryProps {
  totals: BillTotals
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

export function BillSummary({ totals }: BillSummaryProps) {
  return (
    <section className="ledger-section bill-summary" aria-label="Bill summary">
      <div className="summary-title">
        <span>Bill Summary</span>
        <small>Demo rates · Svc {DEMO_CONFIG.serviceChargeLabel} · Tax {DEMO_CONFIG.governmentTaxLabel}</small>
      </div>
      <SummaryRow label="Subtotal" value={formatLkr(totals.subtotal)} />
      <SummaryRow
        label="Service Charge"
        note={DEMO_CONFIG.serviceChargeLabel}
        value={formatLkr(totals.serviceCharge)}
      />
      <SummaryRow
        label="Government Tax"
        note={DEMO_CONFIG.governmentTaxLabel}
        value={formatLkr(totals.governmentTax)}
      />
      <SummaryRow
        label="Patron Loyalty Reward"
        note={DEMO_CONFIG.loyaltyRewardLabel}
        value={`- ${formatLkr(totals.loyaltyReward)}`}
        tone="discount"
      />
      <SummaryRow label="Payable Total" value={formatLkr(totals.payable)} tone="total" />
    </section>
  )
}
