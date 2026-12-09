import { useCallback, useEffect, useRef, useState } from 'react'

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

  // Only the newest request may write state, so a slow old response cannot overwrite it.
  const latestRequest = useRef(0)

  const load = useCallback(() => {
    const request = ++latestRequest.current
    return loadTables(token).then(
      (data) => {
        if (request !== latestRequest.current) return true
        setSnapshot(data)
        setError(null)
        setLoading(false)
        return true
      },
      (cause: unknown) => {
        if (request !== latestRequest.current) return false
        setError(cause instanceof Error ? cause.message : 'Unable to load tables.')
        setLoading(false)
        return false
      },
    )
  }, [token])

  useEffect(() => {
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
