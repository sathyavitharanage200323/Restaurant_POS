import { AppIcon } from '../../../components/common/AppIcon'
import { formatLkr } from '../../../utils/currency'
import { DEMO_TOP_SELLING } from '../data/demoData'
import { DemoBadge } from './DemoBadge'

export function TopSellingItems() {
  return (
    <section className="dash-card dash-top-selling">
      <header className="dash-panel-header">
        <div>
          <h2>Top Selling Items</h2>
          <span>Ranked by demo revenue</span>
        </div>
        <DemoBadge />
      </header>

      <div className="dash-ranked-list">
        {DEMO_TOP_SELLING.map((item, index) => (
          <article key={item.id} className="dash-ranked-row">
            <span className="dash-rank">{index + 1}</span>
            <img src={item.image} alt="" loading="lazy" />
            <div className="dash-ranked-copy">
              <strong>{item.name}</strong>
              <span>
                {item.units} units · {formatLkr(item.revenue)}
              </span>
              <div className="dash-performance-track">
                <span style={{ width: `${Math.min(item.performance * 4, 100)}%` }} />
              </div>
            </div>
            <span className="dash-performance">
              <AppIcon name="trendingUp" size={11} />
              {item.performance}%
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}
