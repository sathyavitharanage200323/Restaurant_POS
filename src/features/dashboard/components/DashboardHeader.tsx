import { AppIcon } from '../../../components/common/AppIcon'
import type { AuthIdentity } from '../../../types/electron-api'
import type { DateRangeKey } from '../types'
import { DemoBadge } from './DemoBadge'

interface DashboardHeaderProps {
  identity: AuthIdentity | null
  restaurantName: string
  timezone: string
  dateRange: DateRangeKey
  onDateRangeChange: (range: DateRangeKey) => void
  now: Date
  lastRefreshed: Date
  onRefresh: () => void
}

const RANGE_OPTIONS: Array<{ key: DateRangeKey; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
]

export function DashboardHeader({
  identity,
  restaurantName,
  timezone,
  dateRange,
  onDateRangeChange,
  now,
  lastRefreshed,
  onRefresh,
}: DashboardHeaderProps) {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      hour12: false,
    }).format(now),
  )
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'
  const date = new Intl.DateTimeFormat('en-LK', {
    timeZone: timezone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now)
  const weekday = new Intl.DateTimeFormat('en-LK', {
    timeZone: timezone,
    weekday: 'long',
  }).format(now)
  const refreshedAt = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(lastRefreshed)

  return (
    <header className="dash-header">
      <div className="dash-header-copy">
        <div className="dash-greeting-line">
          <h1>
            {greeting}, {identity?.fullName ?? 'Demo User'}
          </h1>
          <DemoBadge />
        </div>
        <p>Here&apos;s what&apos;s happening at your restaurant today.</p>
        <div className="dash-header-meta">
          <span>{date}</span>
          <span className="dash-meta-divider" />
          <span>{weekday}</span>
          <span className="dash-meta-divider" />
          <span>{restaurantName}</span>
          {!identity ? <span className="dash-session-note">Demo session</span> : null}
        </div>
      </div>

      <div className="dash-header-actions">
        <div className="dash-range-selector" role="group" aria-label="Date range">
          <AppIcon name="calendar" size={14} />
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              className={dateRange === option.key ? 'is-active' : ''}
              onClick={() => onDateRangeChange(option.key)}
              aria-pressed={dateRange === option.key}
            >
              {option.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="dash-refresh-button"
          onClick={onRefresh}
          title={`Demo data refreshed at ${refreshedAt} (Asia/Colombo)`}
        >
          <AppIcon name="refresh" size={14} />
          Refresh
        </button>
        <span className="dash-refresh-note">Updated {refreshedAt}</span>
      </div>
    </header>
  )
}
