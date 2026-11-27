import { AppIcon } from '../../../components/common/AppIcon'
import { DEMO_LOW_STOCK } from '../data/demoData'
import { DemoBadge } from './DemoBadge'

interface LowStockAlertsProps {
  onViewAll: () => void
}

export function LowStockAlerts({ onViewAll }: LowStockAlertsProps) {
  return (
    <section className="dash-card dash-stock-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Low Stock Alerts</h2>
          <span>Demo ingredient thresholds</span>
        </div>
        <DemoBadge />
      </header>

      <div className="dash-stock-list">
        {DEMO_LOW_STOCK.map((item) => (
          <article key={item.id} className="dash-stock-row">
            <img src={item.image} alt="" loading="lazy" />
            <div>
              <strong>{item.name}</strong>
              <span>
                {item.quantity} / min {item.minimum}
              </span>
            </div>
            <span className={`dash-stock-status is-${item.status.toLowerCase()}`}>
              {item.status}
            </span>
          </article>
        ))}
      </div>

      <button type="button" className="dash-text-action" onClick={onViewAll}>
        View All
        <AppIcon name="arrowRight" size={13} />
      </button>
    </section>
  )
}
