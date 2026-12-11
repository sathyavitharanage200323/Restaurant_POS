import { useEffect, useState } from 'react'

import { getElectronApi, unwrap } from '../../services/ipc'
import type { AuditEntry } from '../../types/electron-api'
import { formatTimestamp } from './settings-fields'

interface AdminAuditProps {
  token: string
}

const LIMITS = [50, 100, 500]

export function AdminAudit({ token }: AdminAuditProps) {
  const [entries, setEntries] = useState<AuditEntry[] | null>(null)
  const [limit, setLimit] = useState(100)
  const [reloadKey, setReloadKey] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const result = await getElectronApi().audit.list(token, limit)
        if (active) {
          setEntries(unwrap(result))
          setError(null)
        }
      } catch (cause) {
        if (active) {
          setEntries([])
          setError(cause instanceof Error ? cause.message : 'Unable to load the audit log.')
        }
      }
    })()
    return () => {
      active = false
    }
  }, [token, limit, reloadKey])

  return (
    <section className="settings-section">
      <div className="settings-section-head">
        <h2>Audit log</h2>
        <p>Newest first. Entries are insert-only and cannot be edited or deleted.</p>
      </div>
      <div className="settings-admin">
        {error ? <div className="settings-banner settings-banner-error" role="alert">{error}</div> : null}

        <div className="settings-toolbar">
          <span className="settings-toolbar-meta">
            {entries === null ? 'Loading entries...' : `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}`}
          </span>
          <span className="settings-toolbar-actions">
            <select
              aria-label="Number of audit entries"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            >
              {LIMITS.map((value) => (
                <option key={value} value={value}>
                  Last {value}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="settings-btn"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Refresh
            </button>
          </span>
        </div>

        {entries !== null && entries.length === 0 ? (
          <div className="settings-empty">No audit entries yet.</div>
        ) : null}

        {entries !== null && entries.length > 0 ? (
          <div className="settings-table-wrap">
            <table className="settings-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Module</th>
                  <th>Record</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{formatTimestamp(entry.createdAt)}</td>
                    <td>{entry.userId === null ? 'System' : `User #${entry.userId}`}</td>
                    <td>{entry.action}</td>
                    <td>{entry.module}</td>
                    <td className="settings-path">{entry.recordRef ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  )
}
