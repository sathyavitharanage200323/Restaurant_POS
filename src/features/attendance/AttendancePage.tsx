import { useCallback, useEffect, useState } from 'react'
import { getElectronApi, unwrap } from '../../services/ipc'
import type { IpcResult } from '../../types/electron-api'

interface AttendanceRecord {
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
}

interface AttendanceFilters {
  employeeId?: string
  outlet?: string
  date?: string
  startDate?: string
  endDate?: string
}

interface AttendanceSummary {
  totalEmployees: number
  presentToday: number
  currentlyWorking: number
  lateArrivals: number
  absentees: number
}

interface EmployeeAttendanceHistory {
  employeeId: string
  employeeEmployeeId: string
  fullName: string
  outlet: string
  attendanceCount: number
  lastAttendance: string | null
  totalHours: number
}

/** The attendance namespace is not typed on ElectronApi yet. */
interface AttendanceApi {
  attendance: {
    list(token: string, filters: AttendanceFilters): Promise<IpcResult<AttendanceRecord[]>>
  }
}

export function AttendancePage({ token = null }: { token?: string | null; identity?: unknown }) {
  const [filters, setFilters] = useState<AttendanceFilters>({})
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [summary, setSummary] = useState<AttendanceSummary>({
    totalEmployees: 0,
    presentToday: 0,
    currentlyWorking: 0,
    lateArrivals: 0,
    absentees: 0,
  })
  const [employeeHistories, setEmployeeHistories] = useState<EmployeeAttendanceHistory[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [todayInput] = useState(() => new Date().toISOString().split('T')[0])

  const loadAttendance = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const api = getElectronApi() as unknown as AttendanceApi
      const result = await api.attendance.list(token ?? '', filters)
      const records = unwrap(result)
      setAttendanceRecords(records)

      // Calculate summary
      const today = new Date().toISOString().split('T')[0]
      const presentToday = records.filter((r) => r.date === today && r.clockOutTime !== null).length
      const currentlyWorking = records.filter((r) => r.date === today && r.clockOutTime === null).length
      const lateArrivals = records.filter((r) => r.date === today && r.lateArrival).length
      const allEmployees = new Set(records.map((r) => r.employeeEmployeeId))
      const absentees = allEmployees.size > 0 ? allEmployees.size - presentToday : 0

      setSummary({
        totalEmployees: allEmployees.size,
        presentToday,
        currentlyWorking,
        lateArrivals,
        absentees,
      })

      // Calculate employee histories
      const histories = records
        .filter((r) => r.clockInTime)
        .reduce((acc, r) => {
          const key = r.employeeEmployeeId
          if (!acc[key]) {
            acc[key] = {
              employeeId: String(r.employeeId),
              employeeEmployeeId: r.employeeEmployeeId,
              fullName: r.employeeName,
              outlet: r.outlet,
              attendanceCount: 0,
              lastAttendance: null,
              totalHours: 0,
            }
          }
          acc[key].attendanceCount++
          if (!acc[key].lastAttendance || r.date > acc[key].lastAttendance) {
            acc[key].lastAttendance = r.date
          }
          if (r.totalHours) {
            acc[key].totalHours += r.totalHours
          }
          return acc
        }, {} as Record<string, EmployeeAttendanceHistory>)

      setEmployeeHistories(
        Object.values(histories).sort((a, b) => b.totalHours - a.totalHours)
      )
    } catch (e: any) {
      setError(e.message ?? 'Failed to load attendance records.')
    } finally {
      setLoading(false)
    }
  }, [filters, token])

  const handleApplyFilters = () => {
    loadAttendance()
  }

  const handleClearFilters = () => {
    // Clearing the filters changes `loadAttendance`, so the effect reloads with
    // the empty filter set.
    setFilters({})
  }

  useEffect(() => {
    if (token) {
      // oxlint-disable-next-line react/set-state-in-effect -- loading a remote list on sign-in is what the effect is for.
      loadAttendance()
    }
  }, [loadAttendance, token])

  return (
    <div className="attendance-page">
      <div className="page-header">
        <h1>Employee Attendance</h1>
        <div className="page-actions">
          <button
            className="btn btn-secondary"
            onClick={handleApplyFilters}
            title="Apply filters"
          >
            Apply
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleClearFilters}
            title="Clear filters"
          >
            Clear
          </button>
        </div>
      </div>

      {error ? (
        <div className="error-banner">{error}</div>
      ) : null}

      <div className="filters-section">
        <div className="filter-row">
          <label>Employee</label>
          <select
            onChange={(e) => setFilters((f) => ({ ...f, employeeId: e.target.value }))}
            defaultValue=""
          >
            <option value="">All Employees</option>
            {/* Employee options would be populated dynamically */}
          </select>
        </div>

        <div className="filter-row">
          <label>Outlet</label>
          <select
            onChange={(e) => setFilters((f) => ({ ...f, outlet: e.target.value }))}
            defaultValue=""
          >
            <option value="">All Outlets</option>
          </select>
        </div>

        <div className="filter-row">
          <label>Date Range</label>
          <div className="date-pickers">
            <input
              type="date"
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              defaultValue={todayInput}
            />
            -
            <input
              type="date"
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              defaultValue={todayInput}
            />
          </div>
        </div>
      </div>

      <div className="summary-section">
        <div className="summary-cards">
          <div className="summary-card">
            <div className="summary-card-label">Total Employees</div>
            <div className="summary-card-value">{summary.totalEmployees}</div>
          </div>
          <div className="summary-card">
            <div className="summary-card-label">Present Today</div>
            <div className="summary-card-value">{summary.presentToday}</div>
          </div>
          <div className="summary-card">
            <div className="summary-card-label">Currently Working</div>
            <div className="summary-card-value">{summary.currentlyWorking}</div>
          </div>
          <div className="summary-card">
            <div className="summary-card-label">Late Arrivals</div>
            <div className="summary-card-value">{summary.lateArrivals}</div>
          </div>
          <div className="summary-card">
            <div className="summary-card-label">Absentees</div>
            <div className="summary-card-value">{summary.absentees}</div>
          </div>
        </div>
      </div>

      <div className="attendance-records-section">
        <h2>Attendance Records</h2>
        {loading ? (
          <p>Loading attendance records...</p>
        ) : (
          <div className="records-table">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Outlet</th>
                  <th>Date</th>
                  <th>Clock In</th>
                  <th>Clock Out</th>
                  <th>Hours</th>
                  <th>Late</th>
                  <th>Early</th>
                  <th>Overtime</th>
                </tr>
              </thead>
              <tbody>
                {attendanceRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{record.employeeName}</td>
                    <td>{record.employeeEmployeeId}</td>
                    <td>{record.outlet}</td>
                    <td>{record.date}</td>
                    <td>{record.clockInTime || '—'}</td>
                    <td>{record.clockOutTime || '—'}</td>
                    <td>{record.totalHours?.toFixed(2) || '—'}</td>
                    <td>{record.lateArrival ? 'Yes' : 'No'}</td>
                    <td>{record.earlyDeparture ? 'Yes' : 'No'}</td>
                    <td>{record.overtimeHours?.toFixed(2) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {attendanceRecords.length === 0 && <p>No attendance records found.</p>}
      </div>

      <div className="employee-history-section">
        <h2>Employee Attendance History</h2>
        {employeeHistories.length === 0 ? (
          <p>No employee attendance history found.</p>
        ) : (
          <div className="histories-table">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Outlet</th>
                  <th>Attendance Count</th>
                  <th>Total Hours</th>
                  <th>Last Attendance</th>
                </tr>
              </thead>
              <tbody>
                {employeeHistories.map((hist) => (
                  <tr key={hist.employeeId}>
                    <td>{hist.fullName}</td>
                    <td>{hist.employeeEmployeeId}</td>
                    <td>{hist.outlet}</td>
                    <td>{hist.attendanceCount}</td>
                    <td>{hist.totalHours.toFixed(2)}</td>
                    <td>{hist.lastAttendance || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}