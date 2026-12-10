import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { loadTables } from '../../tables/services/tablesApi'
import type { CustomerRecord, ReservationRecord, TableOrderRecord } from '../../tables/types'

function parseUtc(iso: string): Date {
  // Ensure dates from SQLite (datetime('now') without TZ) are treated as UTC
  // SQLite stores: "2026-12-09 08:30:00" - must add Z to treat as UTC
  // Also handle already-ISO strings with Z suffix
  const normalized = iso.includes('T') ? iso : iso.replace(' ', 'T')
  return new Date(normalized + (normalized.endsWith('Z') ? '' : 'Z'))
}

export interface CustomerSummary extends CustomerRecord {
  reservationCount: number
  lastActivityAt: string | null
  upcomingReservationCount: number
}

function buildSummaries(
  customers: CustomerRecord[],
  reservations: ReservationRecord[],
): CustomerSummary[] {
  const stats = new Map<number, { count: number; upcoming: number; latest: string }>()
  for (const { customerId, status, reservationAt } of reservations) {
    const entry = stats.get(customerId) ?? { count: 0, upcoming: 0, latest: '' }
    entry.count += 1
    if (status === 'upcoming') entry.upcoming += 1
    if (reservationAt > entry.latest) entry.latest = reservationAt
    stats.set(customerId, entry)
  }

  return customers
    .map((customer) => {
      const entry = stats.get(customer.id)
      const lastReservationAt = entry?.latest ?? ''
      const lastOrderAt = customer.lastOrderAt ?? ''
      return {
        ...customer,
        reservationCount: entry?.count ?? 0,
        upcomingReservationCount: entry?.upcoming ?? 0,
        lastActivityAt: (lastReservationAt > lastOrderAt ? lastReservationAt : lastOrderAt) || null,
      }
    })
    .sort((a, b) => {
      const activity = (b.lastActivityAt ?? '').localeCompare(a.lastActivityAt ?? '')
      if (activity !== 0) return activity
      return a.name.localeCompare(b.name)
    })
}

export function useCustomers(token: string | null) {
  const [customers, setCustomers] = useState<CustomerRecord[]>([])
  const [reservations, setReservations] = useState<ReservationRecord[]>([])
  const [orders, setOrders] = useState<TableOrderRecord[]>([])
  // The token whose data has arrived; undefined while a manual reload is pending.
  const [loadedToken, setLoadedToken] = useState<string | null | undefined>(undefined)
  const loading = loadedToken !== token
  const [error, setError] = useState<string | null>(null)

  // Only the newest request may write state, so a slow old response cannot overwrite it.
  const latestRequest = useRef(0)

  const load = useCallback(() => {
    const request = ++latestRequest.current
    return loadTables(token).then(
      (snapshot) => {
        if (request !== latestRequest.current) return
        setCustomers(snapshot.customers)
        setReservations(snapshot.reservations)
        setOrders(snapshot.orders)
        setError(null)
        setLoadedToken(token)
      },
      (cause: unknown) => {
        if (request !== latestRequest.current) return
        setError(cause instanceof Error ? cause.message : 'Unable to load customers.')
        setLoadedToken(token)
      },
    )
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  const reload = useCallback(() => {
    setLoadedToken(undefined)
    return load()
  }, [load])

  const summaries = useMemo(
    () => buildSummaries(customers, reservations),
    [customers, reservations],
  )

  return { customers: summaries, reservations, orders, loading, error, reload }
}