import { AppIcon } from '../../../components/common/AppIcon'
import type { KpiMetric } from '../types'

interface KpiCardProps {
  metric: KpiMetric
}

function Sparkline({ values, tone }: { values: number[]; tone: 'up' | 'down' }) {
  const max = Math.max(...values)
  const min = Math.min(...values)
  const spread = max - min || 1
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * 100
      const y = 28 - ((value - min) / spread) * 24
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg
      className={`dash-sparkline is-${tone}`}
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      role="img"
      aria-label="Demo trend visualization"
    >
      <polyline points={points} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function KpiCard({ metric }: KpiCardProps) {
  const isDown = metric.change.startsWith('-')

  return (
    <article className="dash-card dash-kpi-card">
      <div className="dash-kpi-top">
        <span className="dash-kpi-icon">
          <AppIcon name={metric.icon} size={18} />
        </span>
        <span className={`dash-kpi-change${isDown ? ' is-down' : ''}`}>
          {isDown ? <AppIcon name="chevronDown" size={11} /> : <AppIcon name="trendingUp" size={11} />}
          {metric.change}
        </span>
      </div>
      <span className="dash-kpi-title">{metric.title}</span>
      <strong className="dash-kpi-value">{metric.value}</strong>
      <span className="dash-kpi-caption">{metric.caption}</span>
      <Sparkline values={metric.trend} tone={isDown ? 'down' : 'up'} />
    </article>
  )
}
