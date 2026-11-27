import { DEMO_ORDER_STATUS } from '../data/demoData'
import { DemoBadge } from './DemoBadge'
import { DonutChart } from './DonutChart'

export function OrderStatusChart() {
  const total = DEMO_ORDER_STATUS.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <section className="dash-card dash-status-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Order Status</h2>
          <span>Live kitchen and service snapshot</span>
        </div>
        <DemoBadge />
      </header>

      <DonutChart
        slices={DEMO_ORDER_STATUS}
        centerValue={total.toLocaleString('en-LK')}
        centerLabel="total orders"
        formatValue={(value) => value.toLocaleString('en-LK')}
      />
    </section>
  )
}
