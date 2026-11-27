import { AppIcon, type AppIconName } from '../../../components/common/AppIcon'
import { DEMO_TABLE_STATUS } from '../data/demoData'
import { DemoBadge } from './DemoBadge'

const STATUS_CARDS: Array<{
  key: keyof typeof DEMO_TABLE_STATUS
  label: string
  icon: AppIconName
  tone: string
}> = [
  { key: 'total', label: 'Total Tables', icon: 'tables', tone: 'total' },
  { key: 'available', label: 'Available', icon: 'check', tone: 'available' },
  { key: 'occupied', label: 'Occupied', icon: 'user', tone: 'occupied' },
  { key: 'reserved', label: 'Reserved', icon: 'clock', tone: 'reserved' },
  { key: 'cleaning', label: 'Cleaning', icon: 'sparkles', tone: 'cleaning' },
]

export function TableStatusPanel() {
  return (
    <section className="dash-card dash-table-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Table Status</h2>
          <span>Demo floor snapshot</span>
        </div>
        <DemoBadge />
      </header>

      <div className="dash-table-status-grid">
        {STATUS_CARDS.map((card) => (
          <div key={card.key} className={`dash-table-status is-${card.tone}`}>
            <AppIcon name={card.icon} size={15} />
            <strong>{DEMO_TABLE_STATUS[card.key]}</strong>
            <span>{card.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
