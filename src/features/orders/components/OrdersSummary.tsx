import { AppIcon, type AppIconName } from '../../../components/common/AppIcon'
import { formatLkr } from '../../../utils/currency'
import type { OrdersSummary as OrdersSummaryData } from '../types'

interface OrdersSummaryProps {
  summary: OrdersSummaryData
}

const CARDS: Array<{
  key: keyof OrdersSummaryData
  label: string
  caption: string
  icon: AppIconName
  format: (value: number) => string
}> = [
  {
    key: 'active',
    label: 'Active Orders',
    caption: 'New, preparing and ready',
    icon: 'activity',
    format: (value) => String(value),
  },
  {
    key: 'ready',
    label: 'Kitchen Ready',
    caption: 'Awaiting handover',
    icon: 'check',
    format: (value) => String(value),
  },
  {
    key: 'completed',
    label: 'Completed',
    caption: 'Closed demo tickets',
    icon: 'receipt',
    format: (value) => String(value),
  },
  {
    key: 'collected',
    label: 'Collected',
    caption: 'Completed order value',
    icon: 'cash',
    format: formatLkr,
  },
]

export function OrdersSummary({ summary }: OrdersSummaryProps) {
  return (
    <section className="orders-summary-grid" aria-label="Order summary">
      {CARDS.map((card) => (
        <article className="orders-card orders-summary-card" key={card.key}>
          <span className="orders-summary-icon">
            <AppIcon name={card.icon} size={16} />
          </span>
          <div className="orders-summary-copy">
            <span className="orders-summary-label">{card.label}</span>
            <strong className="orders-summary-value">{card.format(summary[card.key])}</strong>
            <span className="orders-summary-caption">{card.caption}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
