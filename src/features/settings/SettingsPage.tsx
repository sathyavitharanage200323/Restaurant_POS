import { useEffect, useMemo, useState } from 'react'

import { AppIcon } from '../../components/common/AppIcon'
import { getElectronApi, unwrap } from '../../services/ipc'
import type { AuthIdentity } from '../../types/electron-api'
import './settings.css'

interface SettingsPageProps {
  token: string | null
  identity: AuthIdentity | null
  onSaved: (settings: Record<string, unknown>) => void
}

type SettingsMap = Record<string, unknown>

interface FieldDef {
  key: string
  label: string
  type: 'text' | 'number' | 'boolean' | 'select'
  description?: string
  options?: Array<{ value: string; label: string }>
  min?: number
  max?: number
  step?: number
}

interface SectionDef {
  title: string
  description: string
  fields: FieldDef[]
}

const SECTIONS: SectionDef[] = [
  {
    title: 'Restaurant',
    description: 'Basic identity shown across receipts and the shell.',
    fields: [
      { key: 'restaurant.name', label: 'Restaurant name', type: 'text' },
      { key: 'branch.name', label: 'Branch name', type: 'text' },
    ],
  },
  {
    title: 'Localization',
    description: 'Language, currency, date format, and timezone defaults.',
    fields: [
      {
        key: 'localization.language',
        label: 'Language',
        type: 'select',
        options: [
          { value: 'en', label: 'English' },
          { value: 'si', label: 'Sinhala' },
          { value: 'ta', label: 'Tamil' },
        ],
      },
      {
        key: 'localization.currency',
        label: 'Currency',
        type: 'select',
        options: [
          { value: 'LKR', label: 'LKR' },
          { value: 'USD', label: 'USD' },
          { value: 'EUR', label: 'EUR' },
          { value: 'GBP', label: 'GBP' },
        ],
      },
      {
        key: 'localization.dateFormat',
        label: 'Date format',
        type: 'select',
        options: [
          { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
          { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
          { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
        ],
      },
      { key: 'localization.timezone', label: 'Timezone', type: 'text' },
    ],
  },
  {
    title: 'Billing & Tax',
    description: 'Tax, service charge, and cash rounding behavior.',
    fields: [
      { key: 'billing.taxEnabled', label: 'Enable tax', type: 'boolean' },
      { key: 'billing.taxRate', label: 'Tax rate (%)', type: 'number', min: 0, max: 100, step: 0.01 },
      { key: 'billing.serviceChargeEnabled', label: 'Enable service charge', type: 'boolean' },
      {
        key: 'billing.serviceChargeRate',
        label: 'Service charge rate (%)',
        type: 'number',
        min: 0,
        max: 100,
        step: 0.01,
      },
      {
        key: 'billing.cashRounding',
        label: 'Cash rounding',
        type: 'select',
        options: [
          { value: 'none', label: 'None' },
          { value: 'up', label: 'Round up' },
          { value: 'down', label: 'Round down' },
          { value: 'nearest', label: 'Nearest' },
        ],
      },
    ],
  },
  {
    title: 'Devices & Integrations',
    description: 'Terminal, kitchen display, and receipt printer configuration used for live status.',
    fields: [
      { key: 'terminal.id', label: 'Terminal ID', type: 'text', description: 'Shown in top bar and POS status.' },
      { key: 'kds.enabled', label: 'Enable KDS integration', type: 'boolean' },
      { key: 'kds.endpointUrl', label: 'KDS endpoint URL', type: 'text', description: 'HTTP/WS endpoint for kitchen display health checks.' },
      { key: 'printer.receiptName', label: 'Receipt printer name', type: 'text', description: 'Configured receipt printer name (Electron can match OS printers).' },
    ],
  },
  {
    title: 'System',
    description: 'Operational system preferences.',
    fields: [
      { key: 'system.backupLocation', label: 'Backup location', type: 'text', description: 'Local folder path for backups.' },
    ],
  },
]

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}
function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}
function asBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

export function SettingsPage({ token, identity, onSaved }: SettingsPageProps) {
  const [settings, setSettings] = useState<SettingsMap>({})
  const [draft, setDraft] = useState<SettingsMap>({})
  const [loadedToken, setLoadedToken] = useState<string | null | undefined>(undefined)
  const loading = loadedToken !== token
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const canManage = !!token && (identity?.permissions.includes('settings.manage') ?? false)

  useEffect(() => {
    let active = true
    const request: Promise<SettingsMap> = token
      ? getElectronApi().settings.get(token).then(unwrap)
      : Promise.resolve({})
    void request
      .then((data) => {
        if (!active) return
        setSettings(data)
        setDraft(data)
        setError(null)
        setLoadedToken(token)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'Unable to load settings.')
        setLoadedToken(token)
      })
    return () => {
      active = false
    }
  }, [token])

  const dirtyKeys = useMemo(() => {
    return Object.keys(draft).filter((key) => draft[key] !== settings[key])
  }, [draft, settings])

  const isDirty = dirtyKeys.length > 0

  const updateField = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    setNotice(null)
  }

  const handleSave = async () => {
    if (!token || !isDirty) return
    setSaving(true)
    setError(null)
    setNotice(null)
    try {
      const changes: SettingsMap = {}
      for (const key of dirtyKeys) changes[key] = draft[key]
      const result = await getElectronApi().settings.update(token, changes)
      const updated = unwrap(result)
      setSettings(updated)
      setDraft(updated)
      onSaved(updated)
      setNotice('Settings saved.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save settings.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setDraft(settings)
    setNotice(null)
    setError(null)
  }

  const renderField = (field: FieldDef) => {
    const value = draft[field.key]
    const disabled = !canManage || saving

    if (field.type === 'boolean') {
      return (
        <label className="settings-toggle" key={field.key}>
          <div className="settings-field-meta">
            <span className="settings-field-label">{field.label}</span>
            {field.description ? <span className="settings-field-desc">{field.description}</span> : null}
          </div>
          <input
            type="checkbox"
            checked={asBool(value)}
            disabled={disabled}
            onChange={(e) => updateField(field.key, e.target.checked)}
          />
        </label>
      )
    }

    if (field.type === 'select') {
      return (
        <label className="settings-field" key={field.key}>
          <span className="settings-field-label">{field.label}</span>
          {field.description ? <span className="settings-field-desc">{field.description}</span> : null}
          <select
            value={asString(value)}
            disabled={disabled}
            onChange={(e) => updateField(field.key, e.target.value)}
          >
            {(field.options ?? []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      )
    }

    if (field.type === 'number') {
      return (
        <label className="settings-field" key={field.key}>
          <span className="settings-field-label">{field.label}</span>
          {field.description ? <span className="settings-field-desc">{field.description}</span> : null}
          <input
            type="number"
            value={asNumber(value)}
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            disabled={disabled}
            onChange={(e) => updateField(field.key, Number(e.target.value))}
          />
        </label>
      )
    }

    return (
      <label className="settings-field" key={field.key}>
        <span className="settings-field-label">{field.label}</span>
        {field.description ? <span className="settings-field-desc">{field.description}</span> : null}
        <input
          type="text"
          value={asString(value)}
          disabled={disabled}
          onChange={(e) => updateField(field.key, e.target.value)}
        />
      </label>
    )
  }

  return (
    <div className="settings-page">
      <header className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>
            Configure restaurant, localization, billing, and system preferences.
            {!token ? ' Sign in to load and save settings.' : !canManage ? ' You have view-only access.' : ''}
          </p>
        </div>
        <div className="settings-header-actions">
          {isDirty ? (
            <button type="button" className="settings-btn settings-btn-ghost" onClick={handleReset} disabled={saving}>
              Discard
            </button>
          ) : null}
          <button
            type="button"
            className="settings-btn settings-btn-primary"
            onClick={() => void handleSave()}
            disabled={!canManage || !isDirty || saving}
          >
            <AppIcon name={saving ? 'refresh' : 'save'} size={15} />
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </header>

      {error ? <div className="settings-banner settings-banner-error" role="alert">{error}</div> : null}
      {notice ? <div className="settings-banner settings-banner-success" role="status">{notice}</div> : null}

      {loading ? (
        <div className="settings-loading">Loading settings...</div>
      ) : (
        <div className="settings-sections">
          {SECTIONS.map((section) => (
            <section className="settings-section" key={section.title}>
              <div className="settings-section-head">
                <h2>{section.title}</h2>
                <p>{section.description}</p>
              </div>
              <div className="settings-fields">{section.fields.map(renderField)}</div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
