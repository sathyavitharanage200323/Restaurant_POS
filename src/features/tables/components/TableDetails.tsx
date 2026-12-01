import { useMemo, useState } from 'react'

import { AppIcon, type AppIconName } from '../../../components/common/AppIcon'
import type { AppView } from '../../shell/navigation'
import type {
  DiningTableRecord,
  ReservationRecord,
  TableActivityRecord,
  TableOrderRecord,
  TableStatus,
} from '../types'
import {
  activityLabel,
  formatCurrency,
  formatDateTime,
  formatElapsed,
  formatTime,
  lineTotal,
  orderSubtotal,
  orderTotal,
  STATUS_LABELS,
  TABLE_STATUSES,
} from '../utils'
import { StatusPill } from './StatusPill'

type DetailsTab = 'order' | 'details' | 'history'

interface TableDetailsProps {
  table: DiningTableRecord | null
  orders: TableOrderRecord[]
  reservations: ReservationRecord[]
  activities: TableActivityRecord[]
  canManage: boolean
  canPrint: boolean
  busy: boolean
  onNavigate: (view: AppView, module?: string) => void
  onEdit: (table: DiningTableRecord) => void
  onOpenOrder: (table: DiningTableRecord) => void
  onAdvanceOrder: (order: TableOrderRecord, status: string) => void
  onReopenOrder: (order: TableOrderRecord) => void
  onTransfer: (table: DiningTableRecord) => void
  onMerge: (table: DiningTableRecord) => void
  onSplit: (order: TableOrderRecord) => void
  onStatus: (table: DiningTableRecord, status: TableStatus) => void
}

const TABS: Array<{ key: DetailsTab; label: string }> = [
  { key: 'order', label: 'Order' },
  { key: 'details', label: 'Details' },
  { key: 'history', label: 'History' },
]

const NEXT_STATUS: Record<string, { label: string; status: string; icon: AppIconName }[]> = {
  new: [
    { label: 'Start preparing', status: 'preparing', icon: 'bolt' },
    { label: 'Mark ready', status: 'ready', icon: 'check' },
    { label: 'Complete', status: 'completed', icon: 'receipt' },
    { label: 'Cancel', status: 'cancelled', icon: 'close' },
  ],
  preparing: [
    { label: 'Mark ready', status: 'ready', icon: 'check' },
    { label: 'Complete', status: 'completed', icon: 'receipt' },
  ],
  ready: [
    { label: 'Complete bill', status: 'completed', icon: 'receipt' },
    { label: 'Cancel', status: 'cancelled', icon: 'close' },
  ],
}

function detailText(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  return Object.entries(value as Record<string, unknown>)
    .map(([key, item]) => `${key}: ${String(item)}`)
    .join(' · ')
}

export function TableDetails({
  table,
  orders,
  reservations,
  activities,
  canManage,
  canPrint,
  busy,
  onNavigate,
  onEdit,
  onOpenOrder,
  onAdvanceOrder,
  onReopenOrder,
  onTransfer,
  onMerge,
  onSplit,
  onStatus,
}: TableDetailsProps) {
  const [tab, setTab] = useState<DetailsTab>('order')

  const tableOrders = useMemo(
    () => orders.filter((order) => order.tableId === table?.id),
    [orders, table?.id],
  )
  const activeOrder = tableOrders.find((order) =>
    ['new', 'preparing', 'ready'].includes(order.status),
  )
  const recentOrder = activeOrder ?? tableOrders[0] ?? null
  const tableActivities = activities.filter((activity) => activity.tableId === table?.id)
  const tableReservation = reservations.find(
    (reservation) => reservation.id === table?.activeReservationId,
  )

  if (!table) {
    return (
      <section className="tables-panel tables-details" aria-label="Table details">
        <div className="tables-empty">
          <AppIcon name="tables" size={22} />
          <strong>Select a table</strong>
          <span>Choose a table from the floor plan to see its order and history.</span>
        </div>
      </section>
    )
  }

  return (
    <section className="tables-panel tables-details" aria-label="Table details">
      <header className="tables-panel-header tables-details-header">
        <div>
          <span className="tables-eyebrow">Selected table</span>
          <h2>
            {table.number}
            <StatusPill status={table.status} compact />
          </h2>
          <span>
            {table.zoneName} · {table.seats} seats
          </span>
        </div>
        <button
          type="button"
          className="tables-icon-button"
          onClick={() => onEdit(table)}
          disabled={!canManage}
          aria-label={`Edit table ${table.number}`}
          title={canManage ? 'Edit table' : 'Sign in to edit tables'}
        >
          <AppIcon name="edit" size={15} />
        </button>
      </header>

      <div className="tables-details-tabs" role="tablist" aria-label="Table details sections">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={tab === item.key ? 'is-active' : ''}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="tables-status-controls" role="group" aria-label="Set table status">
        <span>Status</span>
        <div>
          {TABLE_STATUSES.map((status) => {
            const active = table.status === status
            const blocked =
              (status === 'occupied' && !activeOrder) ||
              (status === 'reserved' && !tableReservation) ||
              ((status === 'available' || status === 'cleaning') && Boolean(activeOrder))
            const reason =
              status === 'occupied' && !activeOrder
                ? 'Open an order before marking a table occupied'
                : status === 'reserved' && !tableReservation
                  ? 'Assign a reservation before marking a table reserved'
                  : status === 'available' || status === 'cleaning'
                    ? activeOrder
                      ? 'Complete or transfer the active order first'
                      : `Mark table ${status}`
                    : `Mark table ${status}`
            return (
              <button
                key={status}
                type="button"
                className={`is-${status}${active ? ' is-current' : ''}`}
                aria-pressed={active}
                disabled={!canManage || busy || active || blocked}
                onClick={() => onStatus(table, status)}
                title={reason}
              >
                <span />
                {STATUS_LABELS[status]}
              </button>
            )
          })}
        </div>
      </div>

      <div className="tables-details-body">
        {tab === 'order' ? (
          recentOrder ? (
            <>
              <div className="tables-order-card">
                <div className="tables-order-card-head">
                  <div>
                    <strong>{recentOrder.orderNo}</strong>
                    <span>
                      {recentOrder.customerName ?? 'Walk-in guest'} · {formatTime(recentOrder.createdAt)}
                    </span>
                  </div>
                  <span className={`tables-order-status is-${recentOrder.status}`}>
                    {recentOrder.status}
                  </span>
                </div>
                <div className="tables-order-lines">
                  {recentOrder.lines.length === 0 ? (
                    <span className="tables-muted">No items recorded for this order.</span>
                  ) : (
                    recentOrder.lines.map((line) => (
                      <div key={line.id} className="tables-order-line">
                        <span>
                          <strong>{line.name}</strong>
                          {line.modifier ? <small>{line.modifier}</small> : null}
                          <small>
                            {line.quantity} × {formatCurrency(line.unitPrice)}
                          </small>
                        </span>
                        <span>{formatCurrency(lineTotal(line))}</span>
                      </div>
                    ))
                  )}
                </div>
                <div className="tables-order-totals">
                  <div>
                    <span>Subtotal</span>
                    <span>{formatCurrency(orderSubtotal(recentOrder))}</span>
                  </div>
                  <div>
                    <span>Service charge</span>
                    <span>{formatCurrency(recentOrder.serviceCharge)}</span>
                  </div>
                  <div>
                    <span>Tax</span>
                    <span>{formatCurrency(recentOrder.taxAmount)}</span>
                  </div>
                  <div>
                    <span>Discount</span>
                    <span>− {formatCurrency(recentOrder.discountAmount)}</span>
                  </div>
                  <div className="is-grand">
                    <span>Grand total</span>
                    <span>{formatCurrency(orderTotal(recentOrder))}</span>
                  </div>
                </div>
                <div className="tables-order-card-foot">
                  <button
                    type="button"
                    className="tables-secondary-button"
                    onClick={() => onNavigate('orders', recentOrder.orderNo)}
                    title="Open this order in Orders"
                  >
                    <AppIcon name="arrowUpRight" size={13} /> View Order
                  </button>
                  <button
                    type="button"
                    className="tables-secondary-button"
                    onClick={() => window.print()}
                    disabled={!canPrint}
                    title={canPrint ? 'Print bill receipt' : 'Sign in with billing print access'}
                  >
                    <AppIcon name="printer" size={13} /> Print Bill
                  </button>
                </div>
              </div>

              <div className="tables-detail-actions">
                {activeOrder ? (
                  <>
                    {NEXT_STATUS[activeOrder.status]?.map((action) => (
                      <button
                        key={action.status}
                        type="button"
                        className="tables-action-button"
                        onClick={() => onAdvanceOrder(activeOrder, action.status)}
                        disabled={!canManage || busy}
                        title={action.label}
                      >
                        <AppIcon name={action.icon} size={14} />
                        {action.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="tables-action-button"
                      onClick={() => onTransfer(table)}
                      disabled={!canManage || busy}
                      title="Transfer order to another table"
                    >
                      <AppIcon name="transfer" size={14} /> Transfer
                    </button>
                    <button
                      type="button"
                      className="tables-action-button"
                      onClick={() => onMerge(table)}
                      disabled={!canManage || busy}
                      title="Merge with another occupied table"
                    >
                      <AppIcon name="merge" size={14} /> Merge
                    </button>
                    {!activeOrder.isSplit ? (
                      <button
                        type="button"
                        className="tables-action-button"
                        onClick={() => onSplit(activeOrder)}
                        disabled={!canManage || busy}
                        title="Split this bill"
                      >
                        <AppIcon name="split" size={14} /> Split Bill
                      </button>
                    ) : null}
                  </>
                ) : (
                  <button
                    type="button"
                    className="tables-action-button is-primary"
                    onClick={() => onOpenOrder(table)}
                    disabled={!canManage || busy}
                    title="Open a new dine-in order for this table"
                  >
                    <AppIcon name="plus" size={14} /> Open Order
                  </button>
                )}
                {!activeOrder && ['completed', 'refunded', 'cancelled'].includes(recentOrder.status) ? (
                  <button
                    type="button"
                    className="tables-action-button"
                    onClick={() => onReopenOrder(recentOrder)}
                    disabled={!canManage || busy}
                    title="Reopen this closed order"
                  >
                    <AppIcon name="refresh" size={14} /> Reopen Order
                  </button>
                ) : null}
              </div>
            </>
          ) : (
            <div className="tables-empty tables-empty-small">
              <AppIcon name="receipt" size={20} />
              <strong>No order yet</strong>
              <span>Open a dine-in order to start service for {table.number}.</span>
              <button
                type="button"
                className="tables-primary-button tables-primary-compact"
                onClick={() => onOpenOrder(table)}
                disabled={!canManage || busy}
                title="Open order"
              >
                <AppIcon name="plus" size={14} /> Open Order
              </button>
            </div>
          )
        ) : null}

        {tab === 'details' ? (
          <div className="tables-detail-grid">
            <div>
              <span>Table</span>
              <strong>{table.number}</strong>
            </div>
            <div>
              <span>Zone</span>
              <strong>{table.zoneName}</strong>
            </div>
            <div>
              <span>Capacity</span>
              <strong>{table.seats} guests</strong>
            </div>
            <div>
              <span>Shape</span>
              <strong className="tables-capitalize">{table.shape}</strong>
            </div>
            <div>
              <span>Status</span>
              <StatusPill status={table.status} compact />
            </div>
            <div>
              <span>Waiter</span>
              <strong>{table.waiterName ?? 'Unassigned'}</strong>
            </div>
            <div>
              <span>Guest</span>
              <strong>{tableReservation?.customerName ?? '—'}</strong>
            </div>
            <div>
              <span>Started</span>
              <strong>{formatElapsed(table.occupancyStartedAt)}</strong>
            </div>
            <div className="tables-detail-wide">
              <span>Notes</span>
              <strong>{table.notes ?? 'No notes'}</strong>
            </div>
          </div>
        ) : null}

        {tab === 'history' ? (
          tableActivities.length === 0 ? (
            <div className="tables-empty tables-empty-small">
              <AppIcon name="activity" size={20} />
              <strong>No activity yet</strong>
              <span>Status changes and order events will appear here.</span>
            </div>
          ) : (
            <ol className="tables-timeline">
              {tableActivities.slice(0, 30).map((activity) => (
                <li key={activity.id}>
                  <span className={`tables-timeline-dot is-${activity.toStatus ?? activity.fromStatus ?? 'info'}`} />
                  <div>
                    <strong>{activityLabel(activity.action)}</strong>
                    <span>{detailText(activity.detail) ?? `${activity.fromStatus ?? '—'} → ${activity.toStatus ?? '—'}`}</span>
                    <small>{formatDateTime(activity.createdAt)}</small>
                  </div>
                </li>
              ))}
            </ol>
          )
        ) : null}
      </div>

      <div className="tables-print-receipt" aria-hidden="true">
        <h1>LankaServe RMS</h1>
        <p>Table {table.number} · {table.zoneName}</p>
        {recentOrder ? (
          <>
            <p>
              Order {recentOrder.orderNo} · {formatDateTime(recentOrder.createdAt)}
            </p>
            <p>{recentOrder.customerName ?? 'Walk-in guest'}</p>
            <hr />
            {recentOrder.lines.map((line) => (
              <p key={line.id}>
                {line.quantity} × {line.name} — {formatCurrency(lineTotal(line))}
              </p>
            ))}
            <hr />
            <p>
              <strong>Total {formatCurrency(orderTotal(recentOrder))}</strong>
            </p>
          </>
        ) : (
          <p>No order recorded</p>
        )}
      </div>
    </section>
  )
}
