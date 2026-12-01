import { useCallback, useEffect, useState } from 'react'

import { loadTables } from '../services/tablesApi'
import type { TablesSnapshot } from '../types'

interface MutationResult {
  ok: boolean
  error?: string
}

export function useTablesData(token: string | null) {
  const [snapshot, setSnapshot] = useState<TablesSnapshot | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await loadTables(token)
      setSnapshot(data)
      setError(null)
      return true
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Unable to load tables.'
      setError(message)
      return false
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    // Initial load is an external SQLite read; the async result drives the state update.
    // eslint-disable-next-line react/set-state-in-effect
    void load()
  }, [load])

  const mutate = useCallback(
    async (work: () => Promise<unknown>): Promise<MutationResult> => {
      setBusy(true)
      try {
        await work()
        await load()
        return { ok: true }
      } catch (cause) {
        const message = cause instanceof Error ? cause.message : 'Unable to save changes.'
        setError(message)
        return { ok: false, error: message }
      } finally {
        setBusy(false)
      }
    },
    [load],
  )

  const clearError = useCallback(() => setError(null), [])

  return { snapshot, loading, busy, error, load, mutate, clearError }
}
