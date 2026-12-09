import { useCallback, useEffect, useState } from 'react'

export type DeviceState = 'connected' | 'disconnected' | 'checking' | 'not_configured'

export interface DeviceStatus {
  state: DeviceState
  label: string
  detail: string
  lastCheckedAt?: string
}

function nowLabel() {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' }).format(new Date())
}

export function useDeviceStatus(settings: Record<string, unknown>) {
  const kdsEnabled = settings['kds.enabled'] === true
  const kdsEndpoint = typeof settings['kds.endpointUrl'] === 'string' ? settings['kds.endpointUrl'].trim() : ''
  const printerName = typeof settings['printer.receiptName'] === 'string' ? settings['printer.receiptName'].trim() : ''

  const kdsConfigured = kdsEnabled && kdsEndpoint !== ''
  // Only async results and check times are state; everything else is derived from settings.
  const [probe, setProbe] = useState<(DeviceStatus & { endpoint: string }) | null>(null)
  const [printerCheckedAt, setPrinterCheckedAt] = useState(nowLabel)

  const kds: DeviceStatus = !kdsConfigured
    ? { state: 'not_configured', label: 'Not configured', detail: 'Enable KDS and set endpoint in Settings.' }
    : probe?.endpoint === kdsEndpoint
      ? probe
      : { state: 'checking', label: 'Checking', detail: kdsEndpoint }

  const canBrowserPrint = typeof window.print === 'function'
  const printer: DeviceStatus = printerName
    ? {
        // Without Electron printer IPC, report configured state honestly.
        state: 'connected',
        label: 'Configured',
        detail: `Receipt printer configured: ${printerName}. OS-level detection requires Electron printer IPC.`,
        lastCheckedAt: printerCheckedAt,
      }
    : {
        state: canBrowserPrint ? 'connected' : 'not_configured',
        label: canBrowserPrint ? 'Browser print' : 'Not configured',
        detail: canBrowserPrint ? 'No receipt printer configured. Browser print is available.' : 'No printer available.',
        lastCheckedAt: printerCheckedAt,
      }

  const probeKds = useCallback(() => {
    if (!kdsConfigured) return Promise.resolve()
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 4000)
    const settle = (state: DeviceState, label: string, detail: string) =>
      setProbe({ endpoint: kdsEndpoint, state, label, detail, lastCheckedAt: nowLabel() })
    // no-cors allows a basic reachability signal; opaque response still means endpoint responded.
    return fetch(kdsEndpoint, { method: 'GET', mode: 'no-cors', signal: controller.signal })
      .then(
        () => settle('connected', 'Connected', `Endpoint reachable: ${kdsEndpoint}`),
        () => settle('disconnected', 'Disconnected', `Cannot reach ${kdsEndpoint}`),
      )
      .finally(() => window.clearTimeout(timeout))
  }, [kdsConfigured, kdsEndpoint])

  const checkKds = useCallback(() => {
    setProbe(null)
    return probeKds()
  }, [probeKds])

  const checkPrinter = useCallback(() => setPrinterCheckedAt(nowLabel()), [])

  useEffect(() => {
    void probeKds()
    const t = window.setInterval(() => { void probeKds() }, 30000)
    return () => window.clearInterval(t)
  }, [probeKds])

  return { kds, printer, checkKds, checkPrinter }
}

export type DeviceStatuses = ReturnType<typeof useDeviceStatus>
