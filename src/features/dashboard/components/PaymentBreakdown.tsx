import { formatLkr } from '../../../utils/currency'
import { DEMO_PAYMENTS, DEMO_TOTAL_COLLECTED } from '../data/demoData'
import { DemoBadge } from './DemoBadge'
import { DonutChart } from './DonutChart'

export function PaymentBreakdown() {
  return (
    <section className="dash-card dash-payment-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Payment Breakdown</h2>
          <span>Demo settlement mix</span>
        </div>
        <DemoBadge />
      </header>

      <DonutChart
        slices={DEMO_PAYMENTS.map((slice) => ({ ...slice, value: slice.amount }))}
        centerValue="Rs. 125.5k"
        centerLabel="collected"
        formatValue={(value) => formatLkr(value)}
      />

      <div className="dash-payment-total">
        <span>Total collected</span>
        <strong>{formatLkr(DEMO_TOTAL_COLLECTED)}</strong>
      </div>
    </section>
  )
}
