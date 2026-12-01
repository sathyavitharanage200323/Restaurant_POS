import { sqliteAdapter } from './database-adapter'
import { AppError } from './error-handling'
import {
  assertGeometry,
  assertTableNumberAvailable,
  getActiveOrderRow,
  getTableRow,
  getZone,
  readSnapshot,
  recordTableActivity,
  requireTablesActor,
  TABLE_SHAPES,
  TABLE_STATUSES,
  toTable,
} from './tables-shared'
import type {
  CreateTableInput,
  DiningTableRecord,
  LayoutPositionInput,
  TableShape,
  TableStatus,
  TablesSnapshot,
  UpdateTableInput,
} from './tables-types'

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

function nullableText(value: unknown, label: string): string | null {
  const result = text(value, label, false)
  return result.length > 0 ? result : null
}

function number(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new AppError('VALIDATION_ERROR', `${label} must be a number.`)
  }
  return value
}

function integer(value: unknown, label: string): number {
  const result = number(value, label)
  if (!Number.isInteger(result)) {
    throw new AppError('VALIDATION_ERROR', `${label} must be a whole number.`)
  }
  return result
}

function shape(value: unknown): TableShape {
  const result = text(value, 'Shape')
  if (!TABLE_SHAPES.includes(result as TableShape)) {
    throw new AppError('VALIDATION_ERROR', 'Unknown table shape.')
  }
  return result as TableShape
}

function status(value: unknown): TableStatus {
  const result = text(value, 'Status')
  if (!TABLE_STATUSES.includes(result as TableStatus)) {
    throw new AppError('VALIDATION_ERROR', 'Unknown table status.')
  }
  return result as TableStatus
}

function parseCreateInput(value: unknown, excludeId?: number): CreateTableInput {
  const input = objectInput(value, 'Table')
  const seats = integer(input.seats, 'Seating capacity')
  if (seats < 1 || seats > 20) {
    throw new AppError('VALIDATION_ERROR', 'Seating capacity must be between 1 and 20.')
  }
  const parsed: CreateTableInput = {
    number: text(input.number, 'Table number').toUpperCase(),
    shape: shape(input.shape),
    seats,
    zoneId: integer(input.zoneId, 'Zone'),
    status: status(input.status),
    x: number(input.x, 'X position'),
    y: number(input.y, 'Y position'),
    width: number(input.width, 'Width'),
    height: number(input.height, 'Height'),
    waiterName: nullableText(input.waiterName, 'Waiter'),
    notes: nullableText(input.notes, 'Notes'),
  }
  if (!getZone(parsed.zoneId)) {
    throw new AppError('VALIDATION_ERROR', 'Unknown zone.')
  }
  if (parsed.status === 'occupied' || parsed.status === 'reserved') {
    throw new AppError(
      'VALIDATION_ERROR',
      'New tables start as Available or Cleaning. Open an order or assign a reservation first.',
    )
  }
  assertGeometry(parsed)
  assertTableNumberAvailable(parsed.number, excludeId)
  return parsed
}

function parseUpdateInput(value: unknown): UpdateTableInput {
  const input = objectInput(value, 'Table')
  const id = integer(input.id, 'Table id')
  const parsed = parseCreateInput(value, id)
  return { ...parsed, id }
}

export function getTablesSnapshot(token: unknown): TablesSnapshot {
  requireTablesActor(token, 'tables.view')
  return readSnapshot()
}

/** Read-only starter data for demo sessions. It still comes from SQLite. */
export function getTablesPreview(): TablesSnapshot {
  return readSnapshot()
}

export function createTable(token: unknown, value: unknown): DiningTableRecord {
  const actor = requireTablesActor(token, 'tables.manage')
  const input = parseCreateInput(value)
  return sqliteAdapter.transaction(() => {
    const created = sqliteAdapter.execute(
      `INSERT INTO dining_tables
        (number, shape, seats, zone_id, status, x, y, width, height, waiter_name, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.number,
        input.shape,
        input.seats,
        input.zoneId,
        input.status,
        input.x,
        input.y,
        input.width,
        input.height,
        input.waiterName,
        input.notes,
      ],
    )
    const tableId = created.lastInsertRowid
    recordTableActivity(
      tableId,
      'table_created',
      null,
      input.status,
      { number: input.number, zoneId: input.zoneId },
      actor,
    )
    return toTable(getTableRow(tableId)!)
  })
}

export function updateTable(token: unknown, value: unknown): DiningTableRecord {
  const actor = requireTablesActor(token, 'tables.manage')
  const input = parseUpdateInput(value)
  return sqliteAdapter.transaction(() => {
    const current = getTableRow(input.id)
    if (!current) throw new AppError('NOT_FOUND', 'Table was not found.')
    const maxGuests = sqliteAdapter.queryOne<{ guests: number }>(
      `SELECT MAX(guests) AS guests FROM reservations
        WHERE table_id = ? AND status IN ('upcoming', 'seated')`,
      [input.id],
    )?.guests
    if (maxGuests && maxGuests > input.seats) {
      throw new AppError(
        'VALIDATION_ERROR',
        `Seating capacity cannot be below the largest active reservation (${maxGuests}).`,
      )
    }
    if (current.status === 'occupied' && input.status !== 'occupied' && getActiveOrderRow(input.id)) {
      throw new AppError(
        'VALIDATION_ERROR',
        'This table has an active order. Complete or transfer the order before changing its status.',
      )
    }
    if (current.status !== input.status && input.status === 'occupied') {
      throw new AppError('VALIDATION_ERROR', 'Open an order to mark a table as occupied.')
    }
    if (current.status !== input.status && input.status === 'reserved') {
      throw new AppError('VALIDATION_ERROR', 'Assign a reservation to mark a table as reserved.')
    }

    sqliteAdapter.execute(
      `UPDATE dining_tables
         SET number = ?, shape = ?, seats = ?, zone_id = ?, status = ?, x = ?, y = ?,
             width = ?, height = ?, waiter_name = ?, notes = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        input.number,
        input.shape,
        input.seats,
        input.zoneId,
        input.status,
        input.x,
        input.y,
        input.width,
        input.height,
        input.waiterName,
        input.notes,
        input.id,
      ],
    )
    recordTableActivity(
      input.id,
      'table_updated',
      current.status,
      input.status,
      { number: input.number, seats: input.seats, zoneId: input.zoneId },
      actor,
    )
    return toTable(getTableRow(input.id)!)
  })
}

export function deleteTable(token: unknown, tableIdValue: unknown): { deleted: boolean } {
  const actor = requireTablesActor(token, 'tables.manage')
  const tableId = integer(tableIdValue, 'Table id')
  return sqliteAdapter.transaction(() => {
    const current = getTableRow(tableId)
    if (!current) throw new AppError('NOT_FOUND', 'Table was not found.')
    if (getActiveOrderRow(tableId)) {
      throw new AppError('VALIDATION_ERROR', 'A table with an active order cannot be deleted.')
    }
    const activeReservations = sqliteAdapter.queryOne<{ count: number }>(
      `SELECT COUNT(*) AS count FROM reservations
        WHERE table_id = ? AND status IN ('upcoming', 'seated')`,
      [tableId],
    )!.count
    if (activeReservations > 0) {
      throw new AppError('VALIDATION_ERROR', 'Reassign active reservations before deleting this table.')
    }
    recordTableActivity(tableId, 'table_deleted', current.status, null, { number: current.number }, actor)
    sqliteAdapter.execute('DELETE FROM dining_tables WHERE id = ?', [tableId])
    return { deleted: true }
  })
}

export function setTableStatus(token: unknown, tableIdValue: unknown, nextStatusValue: unknown): DiningTableRecord {
  const actor = requireTablesActor(token, 'tables.manage')
  const tableId = integer(tableIdValue, 'Table id')
  const nextStatus = status(nextStatusValue)
  return sqliteAdapter.transaction(() => {
    const current = getTableRow(tableId)
    if (!current) throw new AppError('NOT_FOUND', 'Table was not found.')
    const activeOrder = getActiveOrderRow(tableId)

    if (activeOrder && nextStatus !== 'occupied') {
      throw new AppError(
        'VALIDATION_ERROR',
        'Complete or transfer the active order before changing this table status.',
      )
    }
    if (nextStatus === 'occupied' && !activeOrder) {
      throw new AppError('VALIDATION_ERROR', 'Open an order before marking a table as occupied.')
    }
    if (nextStatus === 'reserved' && !current.active_reservation_id) {
      throw new AppError('VALIDATION_ERROR', 'Assign a reservation before marking a table as reserved.')
    }
    if (nextStatus === current.status) return toTable(current)

    sqliteAdapter.execute(
      `UPDATE dining_tables
         SET status = ?,
             occupancy_started_at = CASE WHEN ? = 'occupied' THEN COALESCE(occupancy_started_at, datetime('now')) ELSE NULL END,
             updated_at = datetime('now')
       WHERE id = ?`,
      [nextStatus, nextStatus, tableId],
    )
    recordTableActivity(tableId, 'status_change', current.status, nextStatus, {}, actor, activeOrder?.id ?? null)
    return toTable(getTableRow(tableId)!)
  })
}

function overlaps(
  a: LayoutPositionInput,
  b: LayoutPositionInput,
): boolean {
  const margin = 6
  return (
    a.x < b.x + b.width + margin &&
    a.x + a.width + margin > b.x &&
    a.y < b.y + b.height + margin &&
    a.y + a.height + margin > b.y
  )
}

function parseLayout(value: unknown): LayoutPositionInput[] {
  if (!Array.isArray(value)) {
    throw new AppError('VALIDATION_ERROR', 'Floor layout must be a list of table positions.')
  }
  return value.map((item) => {
    const input = objectInput(item, 'Table position')
    const parsed: LayoutPositionInput = {
      id: integer(input.id, 'Table id'),
      x: number(input.x, 'X position'),
      y: number(input.y, 'Y position'),
      width: number(input.width, 'Width'),
      height: number(input.height, 'Height'),
    }
    assertGeometry(parsed)
    return parsed
  })
}

export function saveTableLayout(token: unknown, value: unknown): DiningTableRecord[] {
  const actor = requireTablesActor(token, 'tables.manage')
  const positions = parseLayout(value)
  const ids = positions.map((position) => position.id)
  if (new Set(ids).size !== ids.length) {
    throw new AppError('VALIDATION_ERROR', 'A table appears more than once in the layout.')
  }

  return sqliteAdapter.transaction(() => {
    const rows = positions.map((position) => {
      const table = getTableRow(position.id)
      if (!table) throw new AppError('NOT_FOUND', 'A table in the layout no longer exists.')
      return { position, table }
    })

    for (let index = 0; index < rows.length; index += 1) {
      for (let other = index + 1; other < rows.length; other += 1) {
        if (
          rows[index].table.zone_id === rows[other].table.zone_id &&
          overlaps(rows[index].position, rows[other].position)
        ) {
          throw new AppError(
            'VALIDATION_ERROR',
            `${rows[index].table.number} overlaps ${rows[other].table.number}.`,
          )
        }
      }
    }

    for (const { position, table } of rows) {
      sqliteAdapter.execute(
        `UPDATE dining_tables SET x = ?, y = ?, width = ?, height = ?, updated_at = datetime('now')
          WHERE id = ?`,
        [position.x, position.y, position.width, position.height, position.id],
      )
      recordTableActivity(
        position.id,
        'layout_saved',
        table.status,
        table.status,
        { x: position.x, y: position.y, width: position.width, height: position.height },
        actor,
      )
    }
    return rows.map(({ position }) => toTable(getTableRow(position.id)!))
  })
}
