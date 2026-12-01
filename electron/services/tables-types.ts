export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning'
export type TableShape = 'round' | 'square' | 'rectangle'
export type OrderStatus =
  | 'new'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'
  | 'refunded'
  | 'merged'
export type ReservationStatus = 'upcoming' | 'seated' | 'completed' | 'cancelled' | 'no_show'

export interface ZoneRecord {
  id: number
  key: string
  name: string
  description: string | null
  sortOrder: number
}

export interface DiningTableRecord {
  id: number
  number: string
  shape: TableShape
  seats: number
  zoneId: number
  zoneName: string
  zoneKey: string
  status: TableStatus
  x: number
  y: number
  width: number
  height: number
  waiterName: string | null
  occupancyStartedAt: string | null
  activeReservationId: number | null
  notes: string | null
}

export interface CustomerRecord {
  id: number
  name: string
  phone: string | null
  email: string | null
  notes: string | null
}

export interface ReservationRecord {
  id: number
  customerId: number
  customerName: string
  customerPhone: string | null
  tableId: number | null
  tableName: string | null
  reservationAt: string
  guests: number
  status: ReservationStatus
  paymentStatus: string
  notes: string | null
}

export interface OrderLineRecord {
  id: number
  orderId: number
  name: string
  unitPrice: number
  quantity: number
  modifier: string | null
  imageRef: string | null
  sortOrder: number
}

export interface TableOrderRecord {
  id: number
  orderNo: string
  tableId: number | null
  tableName: string | null
  customerId: number | null
  customerName: string | null
  reservationId: number | null
  orderType: string
  status: OrderStatus
  paymentStatus: string
  paymentMethod: string | null
  cashierName: string | null
  discountAmount: number
  serviceCharge: number
  taxAmount: number
  note: string | null
  isSplit: boolean
  mergedIntoOrderId: number | null
  createdAt: string
  completedAt: string | null
  lines: OrderLineRecord[]
}

export interface TableActivityRecord {
  id: number
  tableId: number
  tableName: string | null
  orderId: number | null
  action: string
  fromStatus: string | null
  toStatus: string | null
  detail: Record<string, unknown> | null
  createdAt: string
}

export interface BillSplitRecord {
  id: number
  splitNo: string
  orderId: number
  customerLabel: string
  amount: number
  status: string
  createdAt: string
}

export interface TableMergeRecord {
  id: number
  mergeNo: string
  primaryTableId: number
  orderId: number
  status: string
  tableIds: number[]
  createdAt: string
}

export interface TablesSummary {
  total: number
  available: number
  occupied: number
  reserved: number
  cleaning: number
  activeOrders: number
  upcomingReservations: number
}

export interface TablesSnapshot {
  zones: ZoneRecord[]
  tables: DiningTableRecord[]
  customers: CustomerRecord[]
  reservations: ReservationRecord[]
  orders: TableOrderRecord[]
  activities: TableActivityRecord[]
  splits: BillSplitRecord[]
  merges: TableMergeRecord[]
  summary: TablesSummary
}

export interface CreateTableInput {
  number: string
  shape: TableShape
  seats: number
  zoneId: number
  status: TableStatus
  x: number
  y: number
  width: number
  height: number
  waiterName: string | null
  notes: string | null
}

export interface UpdateTableInput extends CreateTableInput {
  id: number
}

export interface LayoutPositionInput {
  id: number
  x: number
  y: number
  width: number
  height: number
}

export interface CreateReservationInput {
  customerName: string
  phone: string | null
  tableId: number | null
  reservationAt: string
  guests: number
  notes: string | null
}

export interface SplitLineInput {
  lineId: number
  quantity: number
}

export interface SplitInput {
  customerLabel: string
  lines: SplitLineInput[]
}
