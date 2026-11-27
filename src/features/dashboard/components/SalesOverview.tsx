import { formatLkr } from '../../../utils/currency'
import type { ChartMetric, DateRangeKey, SalesPoint } from '../types'
import { DemoBadge } from './DemoBadge'
import { TrendChart } from './TrendChart'

interface SalesOverviewProps {
  points: SalesPoint[]
  metric: ChartMetric
  onMetricChange: (metric: ChartMetric) => void
  dateRange: DateRangeKey
}

const METRICS: Array<{ key: ChartMetric; label: string }> = [
  { key: 'revenue', label: 'Revenue' },
  { key: 'orders', label: 'Orders' },
  { key: 'customers', label: 'Customers' },
]

const RANGE_LABELS: Record<DateRangeKey, string> = {
  today: 'Today',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
}

export function SalesOverview({
  points,
  metric,
  onMetricChange,
  dateRange,
}: SalesOverviewProps) {
  const total = points.reduce((sum, point) => sum + point[metric], 0)
  const displayTotal =
    metric === 'revenue' ? formatLkr(total) : `${total.toLocaleString('en-LK')} ${metric}`

  return (
    <section className="dash-card dash-sales-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Sales Overview</h2>
          <span>{RANGE_LABELS[dateRange]} · sample trend</span>
        </div>
        <DemoBadge />
      </header>

      <div className="dash-sales-summary">
        <strong>{displayTotal}</strong>
        <span>Demo total for selected series</span>
      </div>

      <div className="dash-chart-selector" role="group" aria-label="Chart metric">
        {METRICS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={metric === item.key ? 'is-active' : ''}
            onClick={() => onMetricChange(item.key)}
            aria-pressed={metric === item.key}
          >
            {item.label}
          </button>
        ))}
      </div>

      <TrendChart points={points} metric={metric} />
    </section>
  )
}
