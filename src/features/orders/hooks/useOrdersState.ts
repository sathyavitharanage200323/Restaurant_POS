import { useCallback, useMemo, useState } from 'react'

import { DEMO_ORDERS } from '../data/demoOrders'
import type { OrderRecord, OrderStatus, OrderType, OrdersSummary } from '../types'

export type StatusFilter = 'All' | 'Active' | OrderStatus
export type TypeFilter = 'All' | OrderType

export const STATUS_FILTERS: StatusFilter[] = [
  'All',
  'Active',
  'New',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
  'Refunded',
]

export const TYPE_FILTERS: TypeFilter[] = [
  'All',
  'Dine-In',
  'Takeaway',
  'Delivery',
  'Express Bar',
]

function matchesStatus(order: OrderRecord, filter: StatusFilter): boolean {
  if (filter === 'All') return true
  if (filter === 'Active') {
    return order.status === 'New' || order.status === 'Preparing' || order.status === 'Ready'
  }
  return order.status === filter
}

export function useOrdersState(focusOrderId?: string | null) {
  const [orders, setOrders] = useState<OrderRecord[]>(() => [...DEMO_ORDERS])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('All')
  const [selection, setSelection] = useState<{ sourceFocus: string | null; id: string | null }>(() => ({
    sourceFocus: focusOrderId ?? null,
    id: focusOrderId ?? DEMO_ORDERS[0]?.id ?? null,
  }))

  const currentFocus = focusOrderId ?? null
  const selectedId =
    selection.sourceFocus === currentFocus
      ? selection.id
      : currentFocus ?? DEMO_ORDERS[0]?.id ?? null

  const setSelectedId = useCallback(
    (id: string | null) => {
      setSelection({ sourceFocus: focusOrderId ?? null, id })
    },
    [focusOrderId],
  )

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()
    return orders.filter((order) => {
      const searchableText = [
        order.id,
        order.customer,
        order.table,
        order.orderType,
        order.cashier,
        order.paymentMethod,
        order.status,
        ...order.lines.map((line) => line.name),
      ]
        .join(' ')
        .toLowerCase()

      return (
        matchesStatus(order, statusFilter) &&
        (typeFilter === 'All' || order.orderType === typeFilter) &&
        (!query || searchableText.includes(query))
      )
    })
  }, [orders, search, statusFilter, typeFilter])

  const selectedOrder =
    orders.find((order) => order.id === selectedId) ??
    filteredOrders[0] ??
    orders[0] ??
    null

  const summary = useMemo<OrdersSummary>(
    () => ({
      active: orders.filter(
        (order) =>
          order.status === 'New' || order.status === 'Preparing' || order.status === 'Ready',
      ).length,
      ready: orders.filter((order) => order.status === 'Ready').length,
      completed: orders.filter((order) => order.status === 'Completed').length,
      collected: orders
        .filter((order) => order.status === 'Completed')
        .reduce((total, order) => total + order.totals.payable, 0),
    }),
    [orders],
  )

  const updateStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, status } : order)),
    )
  }, [])

  const clearFilters = useCallback(() => {
    setSearch('')
    setStatusFilter('All')
    setTypeFilter('All')
  }, [])

  return {
    orders,
    filteredOrders,
    selectedOrder,
    summary,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    selectedId,
    setSelectedId,
    updateStatus,
    clearFilters,
  }
}
