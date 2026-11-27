import { sqliteAdapter } from './database-adapter'

export interface AuditEntryInput {
  userId?: number | null
  action: string
  module: string
  recordRef?: string | null
  before?: unknown
  after?: unknown
}

export interface AuditRow {
  id: number
  user_id: number | null
  action: string
  module: string
  record_ref: string | null
  before_json: string | null
  after_json: string | null
  created_at: string
}

/** Insert-only: there is deliberately no update or delete function. */
export function recordAudit(entry: AuditEntryInput): void {
  sqliteAdapter.execute(
    `INSERT INTO audit_logs
      (user_id, action, module, record_ref, before_json, after_json)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      entry.userId ?? null,
      entry.action,
      entry.module,
      entry.recordRef ?? null,
      entry.before === undefined ? null : JSON.stringify(entry.before),
      entry.after === undefined ? null : JSON.stringify(entry.after),
    ],
  )
}

export function listAudit(limit = 100): AuditRow[] {
  const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 500)
  return sqliteAdapter.query<AuditRow>(
    `SELECT id, user_id, action, module, record_ref, before_json, after_json, created_at
       FROM audit_logs ORDER BY id DESC LIMIT ?`,
    [safeLimit],
  )
}
