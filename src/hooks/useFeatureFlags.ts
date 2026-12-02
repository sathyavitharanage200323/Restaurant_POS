import { useCallback, useEffect, useState } from 'react'

import { getElectronApi } from '../services/ipc'
import type { FeatureDefinition } from '../types/electron-api'

export function useFeatureFlags(token: string | null) {
  const [features, setFeatures] = useState<FeatureDefinition[]>([])

  useEffect(() => {
    let active = true
    if (!token) {
      return () => {
        active = false
      }
    }
    void (async () => {
      try {
        const result = await getElectronApi().features.list(token)
        if (active && result.ok) setFeatures(result.data)
      } catch {
        // Feature flags stay hidden when desktop IPC is unavailable.
      }
    })()
    return () => {
      active = false
    }
  }, [token])

  const visibleFeatures = token ? features : []
  const isEnabled = useCallback(
    (key: string) =>
      token !== null && features.some((feature) => feature.key === key && feature.enabled),
    [features, token],
  )

  return { features: visibleFeatures, isEnabled }
}
