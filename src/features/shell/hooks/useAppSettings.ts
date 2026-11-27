import { useEffect, useState } from 'react'

import { unwrap } from '../../../services/ipc'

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
    if (!token) return () => { active = false }

    window.electronAPI.settings
      .get(token)
      .then((result) => {
        if (active) setSettings({ ...DEFAULT_SETTINGS, ...unwrap(result) })
      })
      .catch(() => {
        if (active) setSettings(DEFAULT_SETTINGS)
      })

    return () => {
      active = false
    }
  }, [token])

  return { settings }
}

export function settingString(
  settings: SettingsMap,
  key: string,
  fallback: string,
): string {
  const value = settings[key]
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback
}
