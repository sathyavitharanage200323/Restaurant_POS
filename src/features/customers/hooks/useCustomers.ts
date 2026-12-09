import { useCallback, useEffect, useMemo, useState } from 'react'

import { loadTables } from '../../tables/services/tablesApi'
import type { CustomerRecord, ReservationRecord, TableOrderRecord } from '../../tables/types'

export interface CustomerSummary extends CustomerRecord {
  reservationCount: number
  orderCount: number
  lastActivityAt: string | null
  upcomingReservationCount: number
}

function latestIso(values: Array<string | null | undefined>): string | null {
  let latest: string | null = null
  for (const value of values) {
    if (!value) continue
    if (!latest || value > latest) latest = value
  }
  return latest
}

function buildSummaries(
  customers: CustomerRecord[],
  reservations: ReservationRecord[],
  orders: TableOrderRecord[],
): CustomerSummary[] {
  return customers
    .map((customer) => {
      const customerReservations = reservations.filter((r) => r.customerId === customer.id)
      const customerOrders = orders.filter((o) => o.customerId === customer.id)
      const upcomingReservationCount = customerReservations.filter(
        (r) => r.status === 'upcoming',
      ).length
      const lastActivityAt = latestIso([
        ...customerReservations.map((r) => r.reservationAt),
        ...customerOrders.map((o) => o.completedAt ?? o.createdAt),
      ])

      return {
        ...customer,
        reservationCount: customerReservations.length,
        orderCount: customerOrders.length,
        upcomingReservationCount,
        lastActivityAt,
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

  const load = useCallback(
    () =>
      loadTables(token)
        .then((snapshot) => {
          setCustomers(snapshot.customers)
          setReservations(snapshot.reservations)
          setOrders(snapshot.orders)
          setError(null)
        })
        .catch((cause: unknown) => {
          setError(cause instanceof Error ? cause.message : 'Unable to load customers.')
        })
        .finally(() => setLoadedToken(token)),
    [token],
  )

  useEffect(() => {
    void load()
  }, [load])

  const reload = useCallback(() => {
    setLoadedToken(undefined)
    return load()
  }, [load])

  const summaries = useMemo(
    () => buildSummaries(customers, reservations, orders),
    [customers, reservations, orders],
  )

  return { customers: summaries, reservations, orders, loading, error, reload }
}