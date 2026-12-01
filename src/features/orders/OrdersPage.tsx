import type { AppView } from '../shell/navigation'
import {
  OrderDetails,
  OrdersHeader,
  OrdersSummary,
  OrdersTable,
  OrdersToolbar,
} from './components'
import { useOrdersState } from './hooks/useOrdersState'
import './orders.css'

interface OrdersPageProps {
  focusOrderId?: string | null
  onNavigate: (view: AppView, module?: string) => void
}

export function OrdersPage({ focusOrderId, onNavigate }: OrdersPageProps) {
  const orders = useOrdersState(focusOrderId)

  return (
    <div className="orders-page">
      <OrdersHeader onNewOrder={() => onNavigate('pos')} />
      <OrdersSummary summary={orders.summary} />
      <OrdersToolbar
        search={orders.search}
        onSearchChange={orders.setSearch}
        statusFilter={orders.statusFilter}
        onStatusChange={orders.setStatusFilter}
        typeFilter={orders.typeFilter}
        onTypeChange={orders.setTypeFilter}
        resultCount={orders.filteredOrders.length}
        onClear={orders.clearFilters}
      />
      <div className="orders-layout">
        <OrdersTable
          orders={orders.filteredOrders}
          selectedId={orders.selectedOrder?.id ?? null}
          onSelect={orders.setSelectedId}
        />
        <OrderDetails order={orders.selectedOrder} onStatusChange={orders.updateStatus} />
      </div>
    </div>
  )
}
