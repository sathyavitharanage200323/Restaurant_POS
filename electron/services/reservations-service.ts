import { recordAudit } from './audit-service'
import { requirePermission } from './auth-service'
import { sqliteAdapter } from './database-adapter'
import { AppError } from './error-handling'
import {
  assertTableOperationAccess,
  getActiveOrderRow,
  getTableRow,
  readSnapshot,
  recordTableActivity,
  requireTablesActor,
} from './tables-shared'
import type { CreateReservationInput, ReservationRecord, TablesSnapshot } from './tables-types'

interface ReservationRow {
  id: number
  table_id: number | null
  reservation_at: string
  guests: number
  status: ReservationRecord['status']
}

function objectInput(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new AppError('VALIDATION_ERROR', `${label} must be an object.`)
  }
  return value as Record<string, unknown>
}

function text(value: unknown, label: string, required = true): string {
  if (typeof value !== 'string') {
    if (!required && (value === null || value === undefined)) return ''
    throw new AppError('VALIDATION_ERROR', `${label} must be text.`)
  }
  const trimmed = value.trim()
  if (required && trimmed.length === 0) {
    throw new AppError('VALIDATION_ERROR', `${label} is required.`)
  }
  return trimmed
}

function optionalId(value: unknown, label: string): number | null {
  if (value === null || value === undefined || value === '') return null
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new AppError('VALIDATION_ERROR', `${label} must be a table id.`)
  }
  return value
}

function integer(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new AppError('VALIDATION_ERROR', `${label} must be a whole number.`)
  }
  return value
}

function normalizeDateTime(value: unknown): string {
  const raw = text(value, 'Reservation time')
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('VALIDATION_ERROR', 'Reservation time is not valid.')
  }
  return parsed.toISOString().slice(0, 19).replace('T', ' ')
}

function getReservationRow(id: number): ReservationRow | undefined {
  return sqliteAdapter.queryOne<ReservationRow>('SELECT * FROM reservations WHERE id = ?', [id])
}

function getReservationRecord(id: number): ReservationRecord | undefined {
  return readSnapshot().reservations.find((reservation) => reservation.id === id)
}

function assertTableAssignable(tableId: number, guests: number): void {
  const table = getTableRow(tableId)
  if (!table) throw new AppError('NOT_FOUND', 'Table was not found.')
  if (table.status !== 'available' && table.status !== 'reserved') {
    throw new AppError('VALIDATION_ERROR', `${table.number} is not available for reservations.`)
  }
  if (getActiveOrderRow(tableId)) {
    throw new AppError('VALIDATION_ERROR', `${table.number} has an active order.`)
  }
  if (table.active_reservation_id !== null) {
    throw new AppError('VALIDATION_ERROR', `${table.number} already has an active reservation.`)
  }
  if (guests > table.seats) {
    throw new AppError('VALIDATION_ERROR', `${table.number} seats only ${table.seats} guests.`)
  }
}

function parseCreateInput(value: unknown): CreateReservationInput {
  const input = objectInput(value, 'Reservation')
  const guests = integer(input.guests, 'Guests')
  if (guests < 1 || guests > 20) {
    throw new AppError('VALIDATION_ERROR', 'Guests must be between 1 and 20.')
  }
  return {
    customerName: text(input.customerName, 'Customer name'),
    phone: text(input.phone, 'Phone', false) || null,
    tableId: optionalId(input.tableId, 'Table'),
    reservationAt: normalizeDateTime(input.reservationAt),
    guests,
    notes: text(input.notes, 'Notes', false) || null,
  }
}

export function listReservations(token: unknown): TablesSnapshot {
  requirePermission(token, 'tables.view')
  return readSnapshot()
}

export function createReservation(token: unknown, value: unknown): ReservationRecord {
  const actor = requireTablesActor(token, 'reservations.manage')
  const input = parseCreateInput(value)
  return sqliteAdapter.transaction(() => {
    if (input.tableId !== null) {
      assertTableOperationAccess(actor, input.tableId)
      assertTableAssignable(input.tableId, input.guests)
    }
    const customer = sqliteAdapter.execute(
      `INSERT INTO customers (name, phone, notes) VALUES (?, ?, ?)`,
      [input.customerName, input.phone, input.notes],
    )
    const reservation = sqliteAdapter.execute(
      `INSERT INTO reservations
        (customer_id, table_id, reservation_at, guests, status, payment_status, notes)
       VALUES (?, ?, ?, ?, 'upcoming', 'pending', ?)`,
      [customer.lastInsertRowid, input.tableId, input.reservationAt, input.guests, input.notes],
    )
    const reservationId = reservation.lastInsertRowid
    if (input.tableId !== null) {
      sqliteAdapter.execute(
        `UPDATE dining_tables
            SET status = 'reserved', active_reservation_id = ?, updated_at = datetime('now')
          WHERE id = ?`,
        [reservationId, input.tableId],
      )
      recordTableActivity(
        input.tableId,
        'reservation_created',
        'available',
        'reserved',
        { reservationId, customer: input.customerName },
        actor,
      )
    } else {
      recordAudit({
        userId: actor.userId,
        action: 'tables.reservation_created',
        module: 'tables',
        recordRef: `reservation:${reservationId}`,
        after: { customer: input.customerName, reservationAt: input.reservationAt },
      })
    }
    return getReservationRecord(reservationId)!
  })
}

export function assignReservation(token: unknown, reservationIdValue: unknown, tableIdValue: unknown): ReservationRecord {
  const actor = requireTablesActor(token, 'reservations.manage')
  const reservationId = integer(reservationIdValue, 'Reservation id')
  const tableId = integer(tableIdValue, 'Table id')
  return sqliteAdapter.transaction(() => {
    const reservation = getReservationRow(reservationId)
    if (!reservation) throw new AppError('NOT_FOUND', 'Reservation was not found.')
    if (!['upcoming', 'seated'].includes(reservation.status)) {
      throw new AppError('VALIDATION_ERROR', 'Only active reservations can be assigned.')
    }
    if (reservation.table_id !== null) {
      assertTableOperationAccess(actor, reservation.table_id)
    }
    assertTableOperationAccess(actor, tableId)
    assertTableAssignable(tableId, reservation.guests)

    if (reservation.table_id !== null && reservation.table_id !== tableId) {
      sqliteAdapter.execute(
        `UPDATE dining_tables
            SET active_reservation_id = NULL,
                status = CASE WHEN status = 'reserved' THEN 'available' ELSE status END,
                updated_at = datetime('now')
          WHERE id = ?`,
        [reservation.table_id],
      )
      recordTableActivity(
        reservation.table_id,
        'reservation_moved',
        'reserved',
        'available',
        { reservationId },
        actor,
      )
    }
    sqliteAdapter.execute(
      `UPDATE reservations SET table_id = ?, updated_at = datetime('now') WHERE id = ?`,
      [tableId, reservationId],
    )
    sqliteAdapter.execute(
      `UPDATE dining_tables
          SET status = 'reserved', active_reservation_id = ?, updated_at = datetime('now')
        WHERE id = ?`,
      [reservationId, tableId],
    )
    recordTableActivity(tableId, 'reservation_assigned', 'available', 'reserved', { reservationId }, actor)
    return getReservationRecord(reservationId)!
  })
}

export function seatReservation(token: unknown, reservationIdValue: unknown) {
  const actor = requireTablesActor(token, 'reservations.manage')
  const reservationId = integer(reservationIdValue, 'Reservation id')
  return sqliteAdapter.transaction(() => {
    const reservation = getReservationRow(reservationId)
    if (!reservation) throw new AppError('NOT_FOUND', 'Reservation was not found.')
    if (reservation.status !== 'upcoming') {
      throw new AppError('VALIDATION_ERROR', 'Only upcoming reservations can be seated.')
    }
    if (reservation.table_id === null) {
      throw new AppError('VALIDATION_ERROR', 'Assign a table before seating this reservation.')
    }
    const table = getTableRow(reservation.table_id)
    if (!table) throw new AppError('NOT_FOUND', 'Assigned table was not found.')
    assertTableOperationAccess(actor, table.id)
    if (getActiveOrderRow(table.id)) {
      throw new AppError('VALIDATION_ERROR', `${table.number} already has an active order.`)
    }
    const nextNumberRow = sqliteAdapter.queryOne<{ next: number }>(
      `SELECT COALESCE(MAX(id), 0) + 1 AS next FROM table_orders`,
    )!
    const orderNo = `LS-T${String(nextNumberRow.next).padStart(3, '0')}`
    const fullReservation = getReservationRecord(reservationId)!
    const created = sqliteAdapter.execute(
      `INSERT INTO table_orders
        (order_no, table_id, customer_id, reservation_id, order_type, status, payment_status, cashier_name)
       VALUES (?, ?, ?, ?, 'dine_in', 'new', 'unpaid', ?)`,
      [
        orderNo,
        table.id,
        fullReservation.customerId,
        reservationId,
        actor.fullName || null,
      ],
    )
    sqliteAdapter.execute(
      `UPDATE reservations SET status = 'seated', updated_at = datetime('now') WHERE id = ?`,
      [reservationId],
    )
    sqliteAdapter.execute(
      `UPDATE dining_tables
          SET status = 'occupied', occupancy_started_at = datetime('now'), updated_at = datetime('now')
        WHERE id = ?`,
      [table.id],
    )
    recordTableActivity(
      table.id,
      'reservation_seated',
      'reserved',
      'occupied',
      { reservationId, orderNo },
      actor,
      created.lastInsertRowid,
    )
    return getReservationRecord(reservationId)!
  })
}

export function cancelReservation(token: unknown, reservationIdValue: unknown): ReservationRecord {
  const actor = requireTablesActor(token, 'reservations.manage')
  const reservationId = integer(reservationIdValue, 'Reservation id')
  return sqliteAdapter.transaction(() => {
    const reservation = getReservationRow(reservationId)
    if (!reservation) throw new AppError('NOT_FOUND', 'Reservation was not found.')
    if (!['upcoming', 'seated'].includes(reservation.status)) {
      throw new AppError('VALIDATION_ERROR', 'This reservation is already closed.')
    }
    sqliteAdapter.execute(
      `UPDATE reservations SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?`,
      [reservationId],
    )
    if (reservation.table_id !== null) {
      assertTableOperationAccess(actor, reservation.table_id)
      const activeOrder = getActiveOrderRow(reservation.table_id)
      if (!activeOrder) {
        sqliteAdapter.execute(
          `UPDATE dining_tables
              SET status = CASE WHEN status = 'reserved' THEN 'available' ELSE status END,
                  active_reservation_id = NULL,
                  occupancy_started_at = NULL,
                  updated_at = datetime('now')
            WHERE id = ?`,
          [reservation.table_id],
        )
        recordTableActivity(
          reservation.table_id,
          'reservation_cancelled',
          'reserved',
          'available',
          { reservationId },
          actor,
        )
      }
    }
    return getReservationRecord(reservationId)!
  })
}
