import { AppIcon, type AppIconName } from '../../../components/common/AppIcon'
import type { AppView } from '../../shell/navigation'
import { DemoBadge } from './DemoBadge'

interface QuickAction {
  key: string
  label: string
  icon: AppIconName
  featureKey: string
  permission: string
  view: AppView
  module?: string
}

interface QuickActionsPanelProps {
  isEnabled: (key: string) => boolean
  permissions: string[]
  onNavigate: (view: AppView, module?: string) => void
}

const ACTIONS: QuickAction[] = [
  {
    key: 'pos',
    label: 'New POS Order',
    icon: 'pos',
    featureKey: 'pos_billing',
    permission: 'pos.access',
    view: 'pos',
  },
  {
    key: 'orders',
    label: 'View Orders',
    icon: 'orders',
    featureKey: 'orders',
    permission: 'orders.view',
    view: 'orders',
  },
  {
    key: 'tables',
    label: 'Manage Tables',
    icon: 'tables',
    featureKey: 'tables',
    permission: 'tables.view',
    view: 'tables',
  },
  {
    key: 'reservations',
    label: 'Reservations',
    icon: 'calendar',
    featureKey: 'tables',
    permission: 'tables.view',
    view: 'tables',
    module: 'reservations',
  },
]

export function QuickActionsPanel({
  isEnabled,
  permissions,
  onNavigate,
}: QuickActionsPanelProps) {
  const actions = ACTIONS.filter(
    (action) => isEnabled(action.featureKey) && permissions.includes(action.permission),
  )

  return (
    <section className="dash-card dash-quick-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Quick Actions</h2>
          <span>Jump to your most-used modules</span>
        </div>
        <DemoBadge label="Navigation" title="Actions open the existing POS, orders and tables pages." />
      </header>

      <div className="dash-quick-grid">
        {actions.map((action) => (
          <button
            key={action.key}
            type="button"
            className="dash-quick-action"
            onClick={() => onNavigate(action.view, action.module)}
            title={action.label}
          >
            <AppIcon name={action.icon} size={19} />
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
