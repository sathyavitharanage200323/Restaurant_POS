import type { ServiceStatus, TableStatus } from '../types'
import { SERVICE_STATUS_LABELS, STATUS_LABELS } from '../utils'

interface StatusPillProps {
  status: TableStatus
  compact?: boolean
}

export function StatusPill({ status, compact = false }: StatusPillProps) {
  return (
    <span className={`tables-status-pill is-${status}${compact ? ' is-compact' : ''}`}>
      <span className="tables-status-dot" />
      {STATUS_LABELS[status]}
    </span>
  )
}

interface ServiceStatusPillProps {
  status: ServiceStatus
  compact?: boolean
}

export function ServiceStatusPill({ status, compact = false }: ServiceStatusPillProps) {
  return (
    <span
      className={`tables-status-pill is-service-${status}${compact ? ' is-compact' : ''}`}
      title={`Service state: ${SERVICE_STATUS_LABELS[status]}`}
    >
      <span className="tables-status-dot" />
      {SERVICE_STATUS_LABELS[status]}
    </span>
  )
}
