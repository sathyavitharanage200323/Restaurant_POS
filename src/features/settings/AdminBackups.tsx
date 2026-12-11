import { useEffect, useState } from 'react'

import { getElectronApi, unwrap, usingBrowserMock } from '../../services/ipc'
import type { BackupInfo } from '../../types/electron-api'
import { formatBytes, formatTimestamp } from './settings-fields'

interface AdminBackupsProps {
  token: string
  canRestore: boolean
}

export function AdminBackups({ token, canRestore }: AdminBackupsProps) {
  const [backups, setBackups] = useState<BackupInfo[] | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [restoringPath, setRestoringPath] = useState<string | null>(null)
  const [confirmPath, setConfirmPath] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const result = await getElectronApi().backup.list(token)
        if (active) {
          setBackups(unwrap(result))
          setError(null)
        }
      } catch (cause) {
        if (active) {
          setBackups([])
          setError(cause instanceof Error ? cause.message : 'Unable to load backups.')
        }
      }
    })()
    return () => {
      active = false
    }
  }, [token, reloadKey])

  const createBackup = async () => {
    setCreating(true)
    setError(null)
    setNotice(null)
    try {
      const created = unwrap(await getElectronApi().backup.create(token))
      setNotice(`Backup created: ${created.filePath}`)
      setReloadKey((key) => key + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to create a backup.')
    } finally {
      setCreating(false)
    }
  }

  const restore = async (filePath: string) => {
    setRestoringPath(filePath)
    setError(null)
    setNotice(null)
    try {
      const result = unwrap(await getElectronApi().backup.restore(token, filePath))
      setConfirmPath(null)
      setNotice(`${result.message} Restored at ${formatTimestamp(result.restoredAt)}.`)
      if (!usingBrowserMock()) {
        // The database was replaced, so the open session no longer exists.
        window.setTimeout(() => window.location.reload(), 1200)
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to restore that backup.')
    } finally {
      setRestoringPath(null)
    }
  }

  return (
    <section className="settings-section">
      <div className="settings-section-head">
        <h2>Backups</h2>
        <p>Local copies of the database. Restoring replaces all current data.</p>
      </div>
      <div className="settings-admin">
        {error ? <div className="settings-banner settings-banner-error" role="alert">{error}</div> : null}
        {notice ? <div className="settings-banner settings-banner-success" role="status">{notice}</div> : null}

        <div className="settings-toolbar">
          <span className="settings-toolbar-meta">
            {backups === null ? 'Loading backups...' : `${backups.length} backup${backups.length === 1 ? '' : 's'}`}
          </span>
          <button type="button" className="settings-btn" disabled={creating} onClick={() => void createBackup()}>
            {creating ? 'Creating...' : 'Create backup'}
          </button>
        </div>

        {backups !== null && backups.length === 0 ? (
          <div className="settings-empty">No backups yet. Create one before closing the till.</div>
        ) : null}

        {backups !== null && backups.length > 0 ? (
          <div className="settings-table-wrap">
            <table className="settings-table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Size</th>
                  <th>Created</th>
                  <th>Checked</th>
                  {canRestore ? <th aria-label="Actions" /> : null}
                </tr>
              </thead>
              <tbody>
                {backups.map((backup) => (
                  <tr key={backup.filePath}>
                    <td className="settings-path">{backup.filePath}</td>
                    <td>{formatBytes(backup.sizeBytes)}</td>
                    <td>{formatTimestamp(backup.createdAt)}</td>
                    <td>
                      <span className={backup.validated ? 'settings-badge settings-badge-on' : 'settings-badge'}>
                        {backup.validated ? 'Valid' : 'Unchecked'}
                      </span>
                    </td>
                    {canRestore ? (
                      <td>
                        {confirmPath === backup.filePath ? (
                          <span className="settings-confirm">
                            <span>Replace all data and sign everyone out?</span>
                            <button
                              type="button"
                              className="settings-btn settings-btn-primary"
                              disabled={restoringPath !== null}
                              onClick={() => void restore(backup.filePath)}
                            >
                              {restoringPath === backup.filePath ? 'Restoring...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              className="settings-btn settings-btn-ghost"
                              disabled={restoringPath !== null}
                              onClick={() => setConfirmPath(null)}
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="settings-btn settings-btn-ghost"
                            onClick={() => setConfirmPath(backup.filePath)}
                          >
                            Restore
                          </button>
                        )}
                      </td>
                    ) : null}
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
