/**
 * Browser development mock for ElectronApi.
 *
 * Used automatically when window.electronAPI is not present (i.e. running
 * via `npm run dev` in a browser tab instead of inside Electron). It persists
 * users and sessions in localStorage so the full auth flow works without
 * the desktop backend.
 */

import type { ElectronApi, AuthIdentity, IpcResult } from '../types/electron-api'
import type { TablesSnapshot } from '../features/tables/types'

// ── Storage keys ────────────────────────────────────────────────────────────
const USERS_KEY = 'mock_users'
const SESSIONS_KEY = 'mock_sessions'

// ── Tiny types ───────────────────────────────────────────────────────────────
interface StoredUser {
  id: number
  username: string
  fullName: string
  password: string
  roles: string[]
  permissions: string[]
  isActive: boolean
}

type SessionStore = Record<string, AuthIdentity>

// ── Helpers ──────────────────────────────────────────────────────────────────
function readUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as StoredUser[]
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function readSessions(): SessionStore {
  try {
    return JSON.parse(localStorage.getItem(SESSIONS_KEY) ?? '{}') as SessionStore
  } catch {
    return {}
  }
}

function writeSessions(sessions: SessionStore): void {
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions))
}

function makeToken(): string {
  return `mock_${Date.now()}_${Math.random().toString(36).slice(2)}`
}

// ── Empty tables snapshot ────────────────────────────────────────────────────
const EMPTY_SUMMARY = {
  total: 0,
  available: 0,
  occupied: 0,
  reserved: 0,
  cleaning: 0,
  free: 0,
  ordered: 0,
  billPrinted: 0,
  paid: 0,
  activeOrders: 0,
  upcomingReservations: 0,
}

const DEMO_CUSTOMERS: TablesSnapshot['customers'] = [
  { id: 1, name: 'Nimal Perera', phone: '077-123-4567', email: 'nimal.perera@example.com', notes: 'Prefers window seating.', orderCount: 0, lastOrderAt: null },
  { id: 2, name: 'Kavindi Fernando', phone: '071-555-0182', email: 'kavindi.f@example.com', notes: 'Regular lunch customer.', orderCount: 0, lastOrderAt: null },
  { id: 3, name: 'Ruwan Silva', phone: '076-222-3344', email: null, notes: 'Allergic to peanuts.', orderCount: 0, lastOrderAt: null },
  { id: 4, name: 'Priya Wickramasinghe', phone: '075-888-9012', email: 'priya.w@example.com', notes: 'Birthday reservations; prefers quiet corner.', orderCount: 0, lastOrderAt: null },
  { id: 5, name: 'Sunil Jayawardena', phone: '070-444-7788', email: 'sunil.j@example.com', notes: null, orderCount: 0, lastOrderAt: null },
]

const EMPTY_TABLES: TablesSnapshot = {
  zones: [],
  tables: [],
  customers: DEMO_CUSTOMERS,
  reservations: [],
  orders: [],
  activities: [],
  splits: [],
  merges: [],
  staff: [],
  waiterSections: [],
  summary: EMPTY_SUMMARY,
}

// ── The mock ─────────────────────────────────────────────────────────────────
export const browserMock: ElectronApi = {
  auth: {
    async hashPolicy() {
      return ok({ algorithm: 'bcrypt', keyLength: 60 })
    },

    async setupOwner(input) {
      const users = readUsers()
      if (users.length > 0) return fail('Owner already exists.')
      const identity: AuthIdentity = {
        userId: 1,
        username: input.username,
        fullName: input.fullName,
        roles: ['owner'],
        permissions: [
          'dashboard.view',
          'pos.access',
          'orders.view',
          'tables.view',
          'tables.manage',
          'tables.operate',
          'tables.assign_waiter',
          'reservations.manage',
          'billing.reopen',
          'billing.print',
          'kitchen.view',
          'menu.view',
          'inventory.view',
          'suppliers.view',
          'customers.view',
          'cash.view',
          'reports.view',
          'users.view',
          'users.manage',
          'settings.view',
          'features.manage',
        ],
      }
      writeUsers([
        {
          id: 1,
          username: input.username,
          fullName: input.fullName,
          password: input.password,
          roles: identity.roles,
          permissions: identity.permissions,
          isActive: true,
        },
      ])
      return ok(identity)
    },

    async login(username, password) {
      const users = readUsers()
      const user = users.find(
        (u) => u.username === username && u.password === password && u.isActive,
      )
      if (!user) return fail('Invalid username or password.')
      const identity: AuthIdentity = {
        userId: user.id,
        username: user.username,
        fullName: user.fullName,
        roles: user.roles,
        permissions: user.permissions,
      }
      const token = makeToken()
      const sessions = readSessions()
      sessions[token] = identity
      writeSessions(sessions)
      return ok({ token, identity })
    },

    async logout(token) {
      const sessions = readSessions()
      delete sessions[token]
      writeSessions(sessions)
      return ok({ signedOut: true })
    },

    async session(token) {
      const sessions = readSessions()
      const identity = sessions[token]
      if (!identity) return fail('Session expired.')
      return ok(identity)
    },

    async listUsers() {
      return ok(
        readUsers().map((u) => ({
          id: u.id,
          username: u.username,
          fullName: u.fullName,
          isActive: u.isActive,
        })),
      )
    },

    async createUser(_token, input) {
      const users = readUsers()
      const id = users.reduce((max, u) => Math.max(max, u.id), 0) + 1
      const user: StoredUser = {
        id,
        username: input.username,
        fullName: input.fullName,
        password: input.password,
        roles: input.roleKeys,
        permissions: [],
        isActive: true,
      }
      writeUsers([...users, user])
      return ok({ id: user.id, username: user.username, fullName: user.fullName, isActive: true })
    },

    async setUserActive(_token, userId, isActive) {
      const users = readUsers().map((u) => (u.id === userId ? { ...u, isActive } : u))
      writeUsers(users)
      const updated = users.find((u) => u.id === userId)
      if (!updated) return fail('User not found.')
      return ok({ id: updated.id, username: updated.username, fullName: updated.fullName, isActive: updated.isActive })
    },
  },

  rbac: {
    async listRoles() {
      return ok([{ id: 1, key: 'owner', name: 'Owner' }])
    },
    async listPermissions() {
      return ok([])
    },
    async assignRole() {
      return ok({ assigned: true })
    },
  },

  features: {
    async list() {
      return ok([
        { key: 'dashboard', name: 'Dashboard', classification: 'CORE' as const, enabled: true, dependencies: [] },
        { key: 'pos_billing', name: 'POS Billing', classification: 'CORE' as const, enabled: true, dependencies: [] },
        { key: 'orders', name: 'Orders', classification: 'CORE' as const, enabled: true, dependencies: [] },
        { key: 'tables', name: 'Tables', classification: 'CORE' as const, enabled: true, dependencies: [] },
        { key: 'table_timers', name: 'Seat and Last-Order Timers', classification: 'OPTIONAL' as const, enabled: false, dependencies: ['tables'] },
        { key: 'table_min_charge', name: 'Table and Area Minimum Charges', classification: 'OPTIONAL' as const, enabled: false, dependencies: ['tables'] },
        { key: 'customers', name: 'Customers', classification: 'OPTIONAL' as const, enabled: true, dependencies: [] },
        { key: 'menu_management', name: 'Menu Management', classification: 'OPTIONAL' as const, enabled: true, dependencies: [] },
        { key: 'inventory', name: 'Inventory', classification: 'OPTIONAL' as const, enabled: true, dependencies: [] },
        { key: 'reports_analytics', name: 'Reports & Analytics', classification: 'OPTIONAL' as const, enabled: true, dependencies: [] },
        { key: 'settings', name: 'Settings', classification: 'CORE' as const, enabled: true, dependencies: [] },
      ])
    },
    async listPresets() {
      return ok([])
    },
    async set() {
      return fail('Not supported in browser mode.')
    },
    async applyPreset() {
      return fail('Not supported in browser mode.')
    },
  },

  settings: {
    async get() {
      return ok({
        'restaurant.name': 'LankaServe RMS',
        'branch.name': 'Main Branch',
        'terminal.id': 'TERM-01',
        'localization.timezone': 'Asia/Colombo',
      })
    },
    async update() {
      return fail('Not supported in browser mode.')
    },
  },

  audit: {
    async list() {
      return ok([])
    },
  },

  barcode: {
    async scan(token: string, barcode: string) {
      return fail('Barcode scanning not supported in browser mode. Use the desktop app.')
    },
    async lookup(token: string, barcode: string) {
      return ok({ ok: true, data: null, error: 'Barcode scanning available in desktop app only.' })
    },
  },

  attendance: {
    async clockIn(token: string, employeeId: string, outlet: string) {
      return fail('Attendance not supported in browser mode.')
    },
    async clockOut(token: string, attendanceId: number) {
      return fail('Attendance not supported in browser mode.')
    },
    async list(token: string, filters?: unknown) {
      return ok([])
    },
  },

  settings: {
    async get() {
      return ok({
        'restaurant.name': 'LankaServe RMS',
        'branch.name': 'Main Branch',
        'terminal.id': 'TERM-01',
        'localization.timezone': 'Asia/Colombo',
      })
    },
    async update() {
      return fail('Not supported in browser mode.')
    },
  },

  backup: {
    async create() {
      return fail('Not supported in browser mode.')
    },
    async list() {
      return ok([])
    },
    async restore() {
      return fail('Not supported in browser mode.')
    },
  },

  tables: {
    async list() {
      return ok(EMPTY_TABLES)
    },
    async preview() {
      return ok(EMPTY_TABLES)
    },
    async create() {
      return fail('Not supported in browser mode.')
    },
    async update() {
      return fail('Not supported in browser mode.')
    },
    async delete() {
      return fail('Not supported in browser mode.')
    },
    async setStatus() {
      return fail('Not supported in browser mode.')
    },
    async saveLayout() {
      return ok([]),
    },
    async createZone() {
      return fail('Not supported in browser mode.')
    },
    async updateZone() {
      return fail('Not supported in browser mode.')
    },
    async deleteZone() {
      return fail('Not supported in browser mode.')
    },
    async assignWaiter() {
      return fail('Not supported in browser mode.')
    },
    async assignZoneWaiter() {
      return fail('Not supported in browser mode.')
    },
    async setGuests() {
      return fail('Not supported in browser mode.')
    },
    reservations: {
      async create() {
        return fail('Not supported in browser mode.')
      },
      async assign() {
        return fail('Not supported in browser mode.')
      },
      async seat() {
        return fail('Not supported in browser mode.')
      },
      async cancel() {
        return fail('Not supported in browser mode.')
      },
    },

    orders: {
      async open() {
        return fail('Not supported in browser mode.')
      },
      async advance() {
        return fail('Not supported in browser mode.')
      },
      async reopen() {
        return fail('Not supported in browser mode.')
      },
    },

    transfer: {
      return fail('Not supported in browser mode.')
    },
    merge: {
      return fail('Not supported in browser mode.')
    },
    splitBill: {
      return fail('Not supported in browser mode.')
    },
    printBill: {
      return fail('Not supported in browser mode.')
    },
    unmerge: {
      return fail('Not supported in browser mode.')
    },
  },

  pos: {
    async createSale(_token: string, input: unknown) {
      const payload = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
      const lines = Array.isArray(payload.lines) ? payload.lines as Array<Record<string, unknown>> : []
      const total = typeof payload.total === 'number' ? payload.total : 0
      const tendered = typeof payload.tenderedAmount === 'number' ? payload.tenderedAmount : total
      const now = new Date()
      const receiptNo = `POS-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getTime()).slice(-6)}`
      return ok({
        id: Date.now(),
        receiptNo,
        orderType: String(payload.orderType ?? 'dine-in'),
        paymentMethod: String(payload.paymentMethod ?? 'cash'),
        paymentStatus: 'paid',
        subtotal: typeof payload.subtotal === 'number' ? payload.subtotal : 0,
        serviceCharge: typeof payload.serviceCharge === 'number' ? payload.serviceCharge : 0,
        taxAmount: typeof payload.taxAmount === 'number' ? payload.taxAmount : 0,
        discountAmount: typeof payload.discountAmount === 'number' ? payload.discountAmount : 0,
        total,
        tenderedAmount: tendered,
        changeAmount: Math.max(0, tendered - total),
        paymentReference: typeof payload.paymentReference === 'string' ? payload.paymentReference : null,
        terminalId: typeof payload.terminalId === 'string' ? payload.terminalId : null,
        cashierName: 'Browser Demo',
        createdAt: now.toISOString(),
        lines: lines.map((l) => ({
          name: String(l.name ?? ''),
          unitPrice: typeof l.unitPrice === 'number' ? l.unitPrice : 0,
          quantity: typeof l.quantity === 'number' ? l.quantity : 0,
          modifiers: Array.isArray(l.modifiers) ? l.modifiers.filter((m): m is string => typeof m === 'string') : [],
          lineTotal: (typeof l.unitPrice === 'number' ? l.unitPrice : 0) * (typeof l.quantity === 'number' ? l.quantity : 0),
        })),
      })
    },
  },
}

// Keep a single erased type for renderer helpers that only need the customer shape.
export type { CustomerRecord }

// ── The mock ─────────────────────────────────────────────────────────────────
function ok<T>(data: T): IpcResult<T> {
  return { ok: true, data }
}

function fail(error: string): IpcResult<never> {
  return { ok: false, error }
}