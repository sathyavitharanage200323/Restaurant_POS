import { recordAudit } from './audit-service'
import { sqliteAdapter } from './database-adapter'
import { AppError } from './error-handling'
import { requirePermission as requireContextPermission, type ActorContext } from './rbac-service'

export interface EmployeeRecord {
  id: number
  employeeId: string
  fullName: string
  outlet: string
  role: string
  isActive: boolean
  createdAt: string
}

export interface AttendanceRecord {
  id: number
  employeeId: number
  employeeEmployeeId: string
  employeeName: string
  outlet: string
  date: string
  clockInTime: string | null
  clockOutTime: string | null
  totalHours: number | null
  lateArrival: boolean
  earlyDeparture: boolean
  overtimeHours: number
  createdAt: string
  updatedAt: string
}

function getCurrentOutlet(): string {
  const settings = sqliteAdapter.queryOne<{ value: string }>('SELECT value FROM settings WHERE key = ?', ['system.outlet'])?.value
  return settings || 'Main Branch'
}

function isTimeLate(clockInTime: string, taxRate: number = 8): boolean {
  if (!clockInTime) return false
  const clockIn = new Date(clockInTime)
  const now = new Date()
  const openingHour = 9 // Restaurant opens at 9 AM
  const openingMinute = 0
  const clockInMinutes = clockIn.getHours() * 60 + clockIn.getMinutes()
  const openingMinutes = openingHour * 60 + openingMinute
  return clockInMinutes > openingMinutes + 15 // Late if more than 15 mins late
}

// Calculate total hours between clock in and clock out
function calculateTotalHours(clockIn: string, clockOut: string | null): number {
  if (!clockIn) return 0
  const start = new Date(clockIn)
  if (!clockOut) {
    const now = new Date()
    const diffMinutes = (now.getTime() - start.getTime()) / 60000
    return Math.max(0, Math.round(diffMinutes / 60 * 100) / 100)
  }
  const end = new Date(clockOut)
  const diffMinutes = (end.getTime() - start.getTime()) / 60000
  return Math.max(0, Math.round(diffMinutes / 60 * 100) / 100)
}

export function clockInEmployee(token: string, employeeId: string, outlet: string): { ok: boolean; error?: string; attendanceId?: number } {
  // Check for existing clock-in (duplicate prevention)
  const existing = sqliteAdapter.queryOne<{ id: number }>(
    'SELECT id FROM employee_attendance WHERE employee_id = ? AND clock_out_time IS NULL AND date = ?',
    [employeeId, new Date().toISOString().split('T')[0]]
  )
  if (existing) {
    return { ok: false, error: 'Employee already clocked in.' }
  }

  // Get employee details
  const employee = sqliteAdapter.queryOne<{ full_name: string }>(
    'SELECT full_name FROM employees WHERE employee_id = ?',
    [employeeId]
  )
  if (!employee) {
    return { ok: false, error: 'Employee not found.' }
  }

  const date = new Date().toISOString().split('T')[0]
  const clockInTime = new Date().toISOString()

  const result = sqliteAdapter.execute(
    'INSERT INTO employee_attendance (employee_id, employee_name, outlet, date, clock_in_time, late_arrival, early_departure, overtime_hours) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [employeeId, employee.full_name, outlet, date, clockInTime, 0, 0, 0]
  )

  const attendanceId = Number(result.lastInsertRowid)

  recordAudit({
    userId: 1, // TODO: get from token
    action: 'employee.attendance.clock_in',
    module: 'attendance',
    recordRef: `attendance:${attendanceId}`,
    after: { employeeId, outlet, date, clockInTime },
  })

  return { ok: true, attendanceId }
}

export function clockOutEmployee(token: string, attendanceId: number): { ok: boolean; error?: string; totalHours?: number; lateArrival?: boolean; earlyDeparture?: boolean; overtimeHours?: number } {
  // Check that attendance record exists and hasn't been clocked out yet
  const attendance = sqliteAdapter.queryOne<{
    employee_id: string
    clock_in_time: string
    clock_out_time: string | null
    date: string
  }>(
    'SELECT employee_id, clock_in_time, clock_out_time, date FROM employee_attendance WHERE id = ?',
    [attendanceId]
  )
  if (!attendance) {
    return { ok: false, error: 'Attendance record not found.' }
  }
  if (attendance.clock_out_time !== null) {
    return { ok: false, error: 'Employee already clocked out.' }
  }

  const clockOutTime = new Date().toISOString()
  const date = attendance.date
  const totalHours = calculateTotalHours(attendance.clock_in_time, clockOutTime)
  const lateArrival = isTimeLate(attendance.clock_in_time)
  const earlyDeparture = // Check if clock out is before typical closing time (9 PM)
    new Date(clockOutTime).getHours() < 21
  const overtimeHours = Math.max(0, totalHours - 8)

  sqliteAdapter.execute(
    'UPDATE employee_attendance SET clock_out_time = ?, total_hours = ?, late_arrival = ?, early_departure = ?, overtime_hours = ?, updated_at = ? WHERE id = ?',
    [clockOutTime, totalHours, lateArrival ? 1 : 0, earlyDeparture ? 1 : 0, overtimeHours, new Date().toISOString(), attendanceId]
  )

  recordAudit({
    userId: 1, // TODO: get from token
    action: 'employee.attendance.clock_out',
    module: 'attendance',
    recordRef: `attendance:${attendanceId}`,
    after: { clockOutTime, totalHours, lateArrival, earlyDeparture, overtimeHours },
  })

  return {
    ok: true,
    totalHours,
    lateArrival,
    earlyDeparture,
    overtimeHours,
  }
}

export function listAttendance(token: string, filters: unknown): AttendanceRecord[] {
  let sql = 'SELECT id, employee_id, employee_name, outlet, date, clock_in_time, clock_out_time, total_hours, late_arrival, early_departure, overtime_hours FROM employee_attendance WHERE 1=1'
  const params: unknown[] = []

  // Apply filters
  if (filters) {
    const filter = filters as Record<string, unknown>
    if (filter.employeeId) {
      sql += ' AND employee_id = ?'
      params.push(filter.employeeId)
    }
    if (filter.outlet) {
      sql += ' AND outlet = ?'
      params.push(filter.outlet)
    }
    if (filter.date) {
      sql += ' AND date = ?'
      params.push(filter.date)
    }
  }

  sql += ' ORDER BY date DESC, clock_in_time DESC'
  const rows = sqliteAdapter.query<{
    id: number
    employee_id: number
    employee_name: string
    outlet: string
    date: string
    clock_in_time: string | null
    clock_out_time: string | null
    total_hours: number | null
    late_arrival: number
    early_departure: number
    overtime_hours: number
    created_at: string
    updated_at: string
  }>(sql, params)

  return rows.map((row) => ({
    id: row.id,
    employeeId: row.employee_id,
    employeeEmployeeId: '',
    employeeName: row.employee_name,
    outlet: row.outlet,
    date: row.date,
    clockInTime: row.clock_in_time,
    clockOutTime: row.clock_out_time,
    totalHours: row.total_hours ?? 0,
    lateArrival: row.late_arrival === 1,
    earlyDeparture: row.early_departure === 1,
    overtimeHours: row.overtime_hours,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }))
}