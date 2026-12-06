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

  const [kds, setKds] = useState<DeviceStatus>({
    state: kdsEnabled && kdsEndpoint ? 'checking' : 'not_configured',
    label: kdsEnabled && kdsEndpoint ? 'Checking' : 'Not configured',
    detail: kdsEnabled && kdsEndpoint ? kdsEndpoint : 'Enable KDS and set endpoint in Settings.',
  })
  const [printer, setPrinter] = useState<DeviceStatus>({
    state: printerName ? 'connected' : 'not_configured',
    label: printerName ? 'Configured' : 'Browser print',
    detail: printerName ? `Receipt printer: ${printerName}` : 'No receipt printer configured. Browser print is available.',
  })

  const checkKds = useCallback(async () => {
    if (!kdsEnabled || !kdsEndpoint) {
      setKds({ state: 'not_configured', label: 'Not configured', detail: 'Enable KDS and set endpoint in Settings.' })
      return
    }
    setKds((prev) => ({ ...prev, state: 'checking', label: 'Checking', detail: kdsEndpoint }))
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 4000)
    try {
      // no-cors allows a basic reachability signal; opaque response still means endpoint responded.
      await fetch(kdsEndpoint, { method: 'GET', mode: 'no-cors', signal: controller.signal })
      setKds({ state: 'connected', label: 'Connected', detail: `Endpoint reachable: ${kdsEndpoint}`, lastCheckedAt: nowLabel() })
    } catch {
      setKds({ state: 'disconnected', label: 'Disconnected', detail: `Cannot reach ${kdsEndpoint}`, lastCheckedAt: nowLabel() })
    } finally {
      window.clearTimeout(timeout)
    }
  }, [kdsEnabled, kdsEndpoint])

  const checkPrinter = useCallback(async () => {
    if (!printerName) {
      setPrinter({
        state: typeof window.print === 'function' ? 'connected' : 'not_configured',
        label: typeof window.print === 'function' ? 'Browser print' : 'Not configured',
        detail: typeof window.print === 'function' ? 'No receipt printer configured. Browser print is available.' : 'No printer available.',
        lastCheckedAt: nowLabel(),
      })
      return
    }
    // Without Electron printer IPC, report configured state honestly.
    setPrinter({
      state: 'connected',
      label: 'Configured',
      detail: `Receipt printer configured: ${printerName}. OS-level detection requires Electron printer IPC.`,
      lastCheckedAt: nowLabel(),
    })
  }, [printerName])

  useEffect(() => {
    void checkKds()
    const t = window.setInterval(() => { void checkKds() }, 30000)
    return () => window.clearInterval(t)
  }, [checkKds])

  useEffect(() => {
    void checkPrinter()
  }, [checkPrinter])

  return { kds, printer, checkKds, checkPrinter }
}
