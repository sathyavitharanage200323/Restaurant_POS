import { ipcMain } from 'electron'

import { handleIpc } from '../services/error-handling'
import {
  cancelReservation,
  assignReservation,
  createReservation,
  listReservations,
  seatReservation,
} from '../services/reservations-service'
import {
  advanceOrderStatus,
  mergeTables,
  openTableOrder,
  printOrderBill,
  reopenOrder,
  splitBill,
  transferTable,
  unmergeTables,
} from '../services/table-orders-service'
import {
  assignTableWaiter,
  assignZoneWaiter,
  createTable,
  createZone,
  deleteTable,
  deleteZone,
  getTablesPreview,
  getTablesSnapshot,
  saveTableLayout,
  setTableGuests,
  setTableStatus,
  updateTable,
  updateZone,
} from '../services/tables-service'

export function registerTablesIpcHandlers(): void {
  ipcMain.handle('tables:list', (_event, token: unknown) =>
    handleIpc(() => getTablesSnapshot(token)),
  )
  ipcMain.handle('tables:preview', () => handleIpc(() => getTablesPreview()))

  ipcMain.handle('tables:create', (_event, token: unknown, input: unknown) =>
    handleIpc(() => createTable(token, input)),
  )
  ipcMain.handle('tables:update', (_event, token: unknown, input: unknown) =>
    handleIpc(() => updateTable(token, input)),
  )
  ipcMain.handle('tables:delete', (_event, token: unknown, tableId: unknown) =>
    handleIpc(() => deleteTable(token, tableId)),
  )
  ipcMain.handle('tables:setStatus', (_event, token: unknown, tableId: unknown, status: unknown) =>
    handleIpc(() => setTableStatus(token, tableId, status)),
  )
  ipcMain.handle('tables:saveLayout', (_event, token: unknown, positions: unknown) =>
    handleIpc(() => saveTableLayout(token, positions)),
  )

  ipcMain.handle('tables:createZone', (_event, token: unknown, input: unknown) =>
    handleIpc(() => createZone(token, input)),
  )
  ipcMain.handle('tables:updateZone', (_event, token: unknown, input: unknown) =>
    handleIpc(() => updateZone(token, input)),
  )
  ipcMain.handle('tables:deleteZone', (_event, token: unknown, zoneId: unknown) =>
    handleIpc(() => deleteZone(token, zoneId)),
  )
  ipcMain.handle('tables:assignWaiter', (
    _event,
    token: unknown,
    tableId: unknown,
    userId: unknown,
  ) => handleIpc(() => assignTableWaiter(token, tableId, userId)))
  ipcMain.handle('tables:assignZoneWaiter', (
    _event,
    token: unknown,
    zoneId: unknown,
    userId: unknown,
  ) => handleIpc(() => assignZoneWaiter(token, zoneId, userId)))
  ipcMain.handle('tables:setGuests', (_event, token: unknown, tableId: unknown, guests: unknown) =>
    handleIpc(() => setTableGuests(token, tableId, guests)),
  )

  ipcMain.handle('reservations:list', (_event, token: unknown) =>
    handleIpc(() => listReservations(token)),
  )
  ipcMain.handle('reservations:create', (_event, token: unknown, input: unknown) =>
    handleIpc(() => createReservation(token, input)),
  )
  ipcMain.handle('reservations:assign', (
    _event,
    token: unknown,
    reservationId: unknown,
    tableId: unknown,
  ) => handleIpc(() => assignReservation(token, reservationId, tableId)))
  ipcMain.handle('reservations:seat', (_event, token: unknown, reservationId: unknown) =>
    handleIpc(() => seatReservation(token, reservationId)),
  )
  ipcMain.handle('reservations:cancel', (_event, token: unknown, reservationId: unknown) =>
    handleIpc(() => cancelReservation(token, reservationId)),
  )

  ipcMain.handle('tableOrders:open', (_event, token: unknown, input: unknown) =>
    handleIpc(() => openTableOrder(token, input)),
  )
  ipcMain.handle('tableOrders:advance', (
    _event,
    token: unknown,
    orderId: unknown,
    status: unknown,
  ) => handleIpc(() => advanceOrderStatus(token, orderId, status)))
  ipcMain.handle('tableOrders:reopen', (_event, token: unknown, orderId: unknown) =>
    handleIpc(() => reopenOrder(token, orderId)),
  )
  ipcMain.handle('tables:transfer', (
    _event,
    token: unknown,
    sourceTableId: unknown,
    destinationTableId: unknown,
  ) => handleIpc(() => transferTable(token, sourceTableId, destinationTableId)))
  ipcMain.handle('tables:merge', (
    _event,
    token: unknown,
    primaryTableId: unknown,
    tableIds: unknown,
  ) => handleIpc(() => mergeTables(token, primaryTableId, tableIds)))
  ipcMain.handle('tables:splitBill', (
    _event,
    token: unknown,
    orderId: unknown,
    splits: unknown,
  ) => handleIpc(() => splitBill(token, orderId, splits)))
  ipcMain.handle('tableOrders:printBill', (_event, token: unknown, orderId: unknown) =>
    handleIpc(() => printOrderBill(token, orderId)),
  )
  ipcMain.handle('tables:unmerge', (_event, token: unknown, mergeId: unknown) =>
    handleIpc(() => unmergeTables(token, mergeId)),
  )
}
