import { useMemo, useState } from 'react'

import { AppIcon } from '../../../components/common/AppIcon'
import type { DiningTableRecord, ReservationRecord } from '../types'
import { formatTime, initials } from '../utils'

interface ReservationsPanelProps {
  reservations: ReservationRecord[]
  tables: DiningTableRecord[]
  canManage: boolean
  onNew: () => void
  onAssign: (reservation: ReservationRecord) => void
  onSeat: (reservation: ReservationRecord) => void
  onCancel: (reservation: ReservationRecord) => void
}

export function ReservationsPanel({
  reservations,
  tables: _tables,
  canManage,
  onNew,
  onAssign,
  onSeat,
  onCancel,
}: ReservationsPanelProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<'reserved' | 'checkedin' | null>(null)
  const [selectedReservationId, setSelectedReservationId] = useState<number | null>(null)

  const reservedCount = reservations.filter((r) => r.status === 'upcoming').length
  const checkedInCount = reservations.filter((r) => r.status === 'seated').length

  const visible = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return reservations
      .filter((r) => {
        if (r.status === 'cancelled' || r.status === 'completed' || r.status === 'no_show')
          return false
        if (activeFilter === 'reserved' && r.status !== 'upcoming') return false
        if (activeFilter === 'checkedin' && r.status !== 'seated') return false
        if (term !== '') {
          const haystack = `${r.customerName} ${r.tableName ?? ''}`.toLowerCase()
          if (!haystack.includes(term)) return false
        }
        return true
      })
      .sort((a, b) => a.reservationAt.localeCompare(b.reservationAt))
  }, [reservations, activeFilter, searchTerm])

  // Group by time label
  const groups = new Map<string, ReservationRecord[]>()
  for (const r of visible) {
    const key = formatTime(r.reservationAt)
    const bucket = groups.get(key) ?? []
    bucket.push(r)
    groups.set(key, bucket)
  }

  const selectedReservation =
    selectedReservationId !== null
      ? reservations.find((r) => r.id === selectedReservationId) ?? null
      : null

  // _tables is kept in the signature for interface compatibility; suppress unused warning via underscore prefix
  void _tables

  return (
    <section className="tables-panel tables-reservations" aria-label="Reservations">
      <header className="tables-panel-header">
        <div>
          <h2>Reservations</h2>
          <span>{reservedCount} upcoming · {checkedInCount} seated</span>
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

      {/* Search bar */}
      <div className="tables-res-search">
        <AppIcon name="search" size={14} />
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search guest or table"
          aria-label="Search reservations"
        />
      </div>

      {/* Filter pills */}
      <div className="tables-res-filter-pills">
        <button
          type="button"
          className={`tables-res-pill${activeFilter === 'reserved' ? ' is-active' : ''}`}
          onClick={() => setActiveFilter(activeFilter === 'reserved' ? null : 'reserved')}
          aria-pressed={activeFilter === 'reserved'}
        >
          Reserved ({reservedCount})
        </button>
        <button
          type="button"
          className={`tables-res-pill${activeFilter === 'checkedin' ? ' is-active' : ''}`}
          onClick={() => setActiveFilter(activeFilter === 'checkedin' ? null : 'checkedin')}
          aria-pressed={activeFilter === 'checkedin'}
        >
          Checked-in ({checkedInCount})
        </button>
      </div>

      {/* Reservation list */}
      <div className="tables-res-list">
        {visible.length === 0 ? (
          <div className="tables-empty tables-empty-small">
            <AppIcon name="calendar" size={20} />
            <strong>No reservations</strong>
            <span>Try another filter or create a new reservation.</span>
          </div>
        ) : (
          Array.from(groups.entries()).map(([timeLabel, rows]) => (
            <div key={timeLabel}>
              <div className="tables-res-time-group">{timeLabel}</div>
              {rows.map((r) => (
                <div
                  key={r.id}
                  className={`tables-res-row${selectedReservationId === r.id ? ' is-selected' : ''}`}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setSelectedReservationId(r.id === selectedReservationId ? null : r.id)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedReservationId(r.id === selectedReservationId ? null : r.id)
                    }
                  }}
                  aria-pressed={selectedReservationId === r.id}
                >
                  <span className="tables-res-badge">
                    {r.tableName
                      ? `T${r.tableName.replace(/\D/g, '')}`
                      : initials(r.customerName)}
                  </span>
                  <span className="tables-res-row-info">
                    <strong>{r.customerName}</strong>
                    <span>
                      {r.guests} person{r.guests !== 1 ? 's' : ''}
                    </span>
                  </span>
                  <span className={`tables-reservation-status is-${r.status}`}>
                    {r.status === 'seated' ? 'Checked-in' : r.status === 'upcoming' ? 'Reserved' : r.status === 'completed' ? 'Done' : r.status === 'cancelled' ? 'Cancelled' : 'No-show'}
                  </span>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Bottom actions */}
      {selectedReservation && canManage ? (
        <div className="tables-res-actions">
          <button
            type="button"
            className="tables-secondary-button"
            onClick={() => {
              onCancel(selectedReservation)
              setSelectedReservationId(null)
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="tables-primary-button"
            onClick={() => {
              if (
                selectedReservation.status === 'upcoming' &&
                selectedReservation.tableId !== null
              ) {
                onSeat(selectedReservation)
              } else {
                onAssign(selectedReservation)
              }
              setSelectedReservationId(null)
            }}
          >
            {selectedReservation.status === 'upcoming' && selectedReservation.tableId !== null ? 'Check-in' : 'Assign'}
          </button>
        </div>
      ) : null}
    </section>
  )
}
