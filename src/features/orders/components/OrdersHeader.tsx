import { AppIcon } from '../../../components/common/AppIcon'
import { DemoBadge } from '../../dashboard/components/DemoBadge'

interface OrdersHeaderProps {
  onNewOrder: () => void
}

export function OrdersHeader({ onNewOrder }: OrdersHeaderProps) {
  return (
    <header className="orders-header">
      <div className="orders-header-copy">
        <h1>Orders</h1>
        <p>Review live tickets, update kitchen status and inspect order totals.</p>
      </div>
      <div className="orders-header-actions">
        <DemoBadge label="Demo orders" title="Sample tickets for interface preview only. No real billing records are connected." />
        <button type="button" className="orders-primary-button" onClick={onNewOrder}>
          <AppIcon name="plus" size={14} />
          New Order
        </button>
      </div>
    </header>
  )
}
