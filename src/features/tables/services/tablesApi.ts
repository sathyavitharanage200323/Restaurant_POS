import { unwrap } from '../../../services/ipc'
import type {
  BillSplitRecord,
  DiningTableRecord,
  ReservationFormInput,
  ReservationRecord,
  SplitInput,
  TableFormInput,
  TableOrderRecord,
  TablesSnapshot,
} from '../types'

const api = () => window.electronAPI.tables

export async function loadTables(token: string | null): Promise<TablesSnapshot> {
  const result = token ? await api().list(token) : await api().preview()
  return unwrap(result)
}

export async function createTable(token: string, input: TableFormInput): Promise<DiningTableRecord> {
  return unwrap(await api().create(token, input))
}

export async function updateTable(token: string, input: TableFormInput): Promise<DiningTableRecord> {
  return unwrap(await api().update(token, { ...input, id: input.id }))
}

export async function deleteTable(token: string, tableId: number): Promise<{ deleted: boolean }> {
  return unwrap(await api().delete(token, tableId))
}

export async function setTableStatus(
  token: string,
  tableId: number,
  status: string,
): Promise<DiningTableRecord> {
  return unwrap(await api().setStatus(token, tableId, status))
}

export async function saveTableLayout(
  token: string,
  positions: Array<{ id: number; x: number; y: number; width: number; height: number }>,
): Promise<DiningTableRecord[]> {
  return unwrap(await api().saveLayout(token, positions))
}

export async function createReservation(
  token: string,
  input: ReservationFormInput,
): Promise<ReservationRecord> {
  return unwrap(await api().reservations.create(token, input))
}

export async function assignReservation(
  token: string,
  reservationId: number,
  tableId: number,
): Promise<ReservationRecord> {
  return unwrap(await api().reservations.assign(token, reservationId, tableId))
}

export async function seatReservation(
  token: string,
  reservationId: number,
): Promise<ReservationRecord> {
  return unwrap(await api().reservations.seat(token, reservationId))
}

export async function cancelReservation(
  token: string,
  reservationId: number,
): Promise<ReservationRecord> {
  return unwrap(await api().reservations.cancel(token, reservationId))
}

export async function openTableOrder(
  token: string,
  input: { tableId: number; customerId: number | null; reservationId: number | null; note: string },
): Promise<TableOrderRecord> {
  return unwrap(await api().orders.open(token, input))
}

export async function advanceOrder(
  token: string,
  orderId: number,
  status: string,
): Promise<TableOrderRecord> {
  return unwrap(await api().orders.advance(token, orderId, status))
}

export async function reopenOrder(token: string, orderId: number): Promise<TableOrderRecord> {
  return unwrap(await api().orders.reopen(token, orderId))
}

export async function transferTable(
  token: string,
  sourceTableId: number,
  destinationTableId: number,
): Promise<TableOrderRecord> {
  return unwrap(await api().transfer(token, sourceTableId, destinationTableId))
}

export async function mergeTables(
  token: string,
  primaryTableId: number,
  tableIds: number[],
): Promise<TableOrderRecord> {
  return unwrap(await api().merge(token, primaryTableId, tableIds))
}

export async function splitBill(
  token: string,
  orderId: number,
  splits: SplitInput[],
): Promise<BillSplitRecord[]> {
  return unwrap(await api().splitBill(token, orderId, splits))
}
