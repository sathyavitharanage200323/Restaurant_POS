import { useMemo, useState } from 'react'

import { AppIcon } from '../../../components/common/AppIcon'
import type { DiningTableRecord, ReservationRecord } from '../types'
import { dateInputValue, formatTime, initials } from '../utils'

type ReservationTab = 'all' | 'upcoming' | 'dine' | 'walkins'

interface ReservationsPanelProps {
  reservations: ReservationRecord[]
  tables: DiningTableRecord[]
  canManage: boolean
  onNew: () => void
  onAssign: (reservation: ReservationRecord) => void
  onSeat: (reservation: ReservationRecord) => void
  onCancel: (reservation: ReservationRecord) => void
}

const TABS: Array<{ key: ReservationTab; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'dine', label: 'On Dine' },
  { key: 'walkins', label: 'Walk-ins' },
]

export function ReservationsPanel({
  reservations,
  tables,
  canManage,
  onNew,
  onAssign,
  onSeat,
  onCancel,
}: ReservationsPanelProps) {
  const [tab, setTab] = useState<ReservationTab>('all')
  const [date, setDate] = useState(dateInputValue)
  const [search, setSearch] = useState('')

  const tableNumbers = useMemo(
    () => new Map(tables.map((table) => [table.id, table.number])),
    [tables],
  )

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return reservations
      .filter((reservation) => {
        const matchesDate =
          date === '' || new Date(reservation.reservationAt.replace(' ', 'T')).toDateString() ===
            new Date(`${date}T00:00:00`).toDateString()
        const matchesTab =
          tab === 'all' ||
          (tab === 'upcoming' && reservation.status === 'upcoming') ||
          (tab === 'dine' && reservation.status === 'seated') ||
          (tab === 'walkins' && reservation.customerName.toLowerCase().includes('walk-in'))
        const matchesSearch =
          term === '' ||
          reservation.customerName.toLowerCase().includes(term) ||
          (reservation.customerPhone ?? '').includes(term) ||
          (reservation.tableName ?? '').toLowerCase().includes(term)
        return matchesDate && matchesTab && matchesSearch && reservation.status !== 'cancelled'
      })
      .sort((a, b) => b.reservationAt.localeCompare(a.reservationAt))
  }, [date, reservations, search, tab])

  return (
    <section className="tables-panel tables-reservations" aria-label="Reservations">
      <header className="tables-panel-header">
        <div>
          <h2>Reservations</h2>
          <span>{reservations.filter((item) => item.status === 'upcoming').length} upcoming today</span>
        </div>
        <button
          type="button"
          className="tables-primary-button tables-primary-compact"
          onClick={onNew}
          disabled={!canManage}
          title={canManage ? 'Create a reservation' : 'Sign in to create reservations'}
        >
          <AppIcon name="plus" size={14} />
          New Reservation
        </button>
      </header>

      <div className="tables-reservation-tabs" role="tablist" aria-label="Reservation filters">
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

      <div className="tables-reservation-filters">
        <label className="tables-field-icon" title="Reservation date">
          <AppIcon name="calendar" size={14} />
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-label="Reservation date"
          />
        </label>
        <label className="tables-field-icon" title="Search reservations">
          <AppIcon name="search" size={14} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search guest or phone"
            aria-label="Search reservations"
          />
        </label>
      </div>

      <div className="tables-reservation-list">
        {visible.length === 0 ? (
          <div className="tables-empty tables-empty-small">
            <AppIcon name="calendar" size={20} />
            <strong>No reservations</strong>
            <span>Try another date or create a new reservation.</span>
          </div>
        ) : (
          visible.map((reservation) => (
            <article key={reservation.id} className="tables-reservation-card">
              <div className="tables-reservation-top">
                <span className="tables-avatar">{initials(reservation.customerName)}</span>
                <div className="tables-reservation-copy">
                  <strong>{reservation.customerName}</strong>
                  <span>
                    <AppIcon name="clock" size={12} />
                    {formatTime(reservation.reservationAt)} · {reservation.guests} guests
                  </span>
                </div>
                <span className={`tables-reservation-status is-${reservation.status}`}>
                  {reservation.status === 'seated' ? 'On dine' : reservation.status}
                </span>
              </div>
              <div className="tables-reservation-meta">
                <span title="Assigned table">
                  <AppIcon name="tables" size={12} />
                  {reservation.tableName ?? tableNumbers.get(reservation.tableId ?? -1) ?? 'Unassigned'}
                </span>
                {reservation.customerPhone ? (
                  <span title="Phone">{reservation.customerPhone}</span>
                ) : null}
                <span className={`tables-payment is-${reservation.paymentStatus}`}>
                  {reservation.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                </span>
              </div>
              {reservation.notes ? <p className="tables-reservation-note">{reservation.notes}</p> : null}
              {canManage ? (
                <div className="tables-reservation-actions">
                  {reservation.status === 'upcoming' ? (
                    <>
                      <button type="button" onClick={() => onAssign(reservation)} title="Assign table">
                        <AppIcon name="tables" size={13} /> Assign
                      </button>
                      {reservation.tableId !== null ? (
                        <button
                          type="button"
                          className="is-strong"
                          onClick={() => onSeat(reservation)}
                          title="Seat guest and open order"
                        >
                          <AppIcon name="check" size={13} /> Seat
                        </button>
                      ) : null}
                    </>
                  ) : null}
                  {reservation.status === 'seated' ? (
                    <span className="tables-reservation-live">
                      <AppIcon name="activity" size={12} /> Seated
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className="is-quiet"
                    onClick={() => onCancel(reservation)}
                    title="Cancel reservation"
                  >
                    <AppIcon name="close" size={13} />
                  </button>
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  )
}
