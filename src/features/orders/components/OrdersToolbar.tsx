import { AppIcon } from '../../../components/common/AppIcon'
import {
  STATUS_FILTERS,
  TYPE_FILTERS,
  type StatusFilter,
  type TypeFilter,
} from '../hooks/useOrdersState'

interface OrdersToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  statusFilter: StatusFilter
  onStatusChange: (value: StatusFilter) => void
  typeFilter: TypeFilter
  onTypeChange: (value: TypeFilter) => void
  resultCount: number
  onClear: () => void
}

export function OrdersToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange,
  resultCount,
  onClear,
}: OrdersToolbarProps) {
  const hasFilters = search.trim().length > 0 || statusFilter !== 'All' || typeFilter !== 'All'

  return (
    <section className="orders-card orders-toolbar" aria-label="Order filters">
      <label className="orders-search">
        <AppIcon name="search" size={14} />
        <input
          type="search"
          value={search}
          placeholder="Search order, table, cashier or item"
          aria-label="Search orders"
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="orders-status-tabs" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            className={`orders-status-tab${statusFilter === filter ? ' is-active' : ''}`}
            aria-pressed={statusFilter === filter}
            onClick={() => onStatusChange(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <label className="orders-type-filter">
        <AppIcon name="filter" size={14} />
        <select
          value={typeFilter}
          aria-label="Filter by order type"
          onChange={(event) => onTypeChange(event.target.value as TypeFilter)}
        >
          {TYPE_FILTERS.map((filter) => (
            <option key={filter} value={filter}>
              {filter === 'All' ? 'All Types' : filter}
            </option>
          ))}
        </select>
        <AppIcon name="chevronDown" size={12} />
      </label>

      <span className="orders-toolbar-count">{resultCount} shown</span>
      <button
        type="button"
        className="orders-text-button"
        onClick={onClear}
        disabled={!hasFilters}
      >
        <AppIcon name="refresh" size={14} />
        Clear filters
      </button>
    </section>
  )
}
