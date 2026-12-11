import { useCallback, useEffect, useState } from 'react'

import { getElectronApi, unwrap, usingBrowserMock } from '../../../services/ipc'

type SettingsMap = Record<string, unknown>

const DEFAULT_SETTINGS: SettingsMap = {
  'restaurant.name': 'LankaServe RMS',
  'branch.name': 'Main Branch',
  'terminal.id': 'TERM-01',
  'localization.timezone': 'Asia/Colombo',
}

export function useAppSettings(token: string | null) {
  const [settings, setSettings] = useState<SettingsMap>(DEFAULT_SETTINGS)

  useEffect(() => {
    let active = true
    // In a browser tab the mock answers without a session, so demo mode still
    // shows saved settings instead of the defaults.
    if (!token && !usingBrowserMock()) return () => { active = false }

    void (async () => {
      try {
        const result = await getElectronApi().settings.get(token ?? '')
        if (active) setSettings({ ...DEFAULT_SETTINGS, ...unwrap(result) })
      } catch {
        if (active) setSettings(DEFAULT_SETTINGS)
      }
    })()

    return () => {
      active = false
    }
  }, [token])

  const applySettings = useCallback(
    (next: SettingsMap) => setSettings({ ...DEFAULT_SETTINGS, ...next }),
    [],
  )

  return { settings, applySettings }
}

export function settingString(
  settings: SettingsMap,
  key: string,
  fallback: string,
): string {
  const value = settings[key]
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback
}
