import type { TableStatus } from '../types'
import { STATUS_LABELS } from '../utils'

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
