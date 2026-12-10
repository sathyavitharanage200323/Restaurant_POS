import { useState, useEffect } from 'react'

export interface BarcodeScanDialogProps {
  open: boolean
  onClose: () => void
  onScanResult: (barcode: { barcode: string }) => void
  initialBarcode?: string
}

export function BarcodeScanDialog({ open, onClose, onScanResult, initialBarcode }: BarcodeScanDialogProps) {
  const [barcode, setBarcode] = useState(initialBarcode ?? '')
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    // Focus the barcode input and start listening
    const input = document.querySelector('input[pos-data="barcode"]') as HTMLInputElement | null
    if (input) {
      input.focus()
      input.select()
    }
    setListening(true)
    setError(null)

    // Cleanup on close
    return () => {
      setListening(false)
    }
  }, [open])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setBarcode('')
      onClose()
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      if (barcode.trim()) {
        onScanResult({ barcode })
        setBarcode('')
        setError(null)
        setListening(false)
        onClose()
      }
      return
    }

    // Build the barcode from keyboard input
    const validChars = /[0-9A-Za-z\-\+\/\.:_]/.test(e.key)
    if (validChars && listening) {
      setBarcode((prev) => prev + e.key)
      setError(null)
    }
  }

  return (
    <div className="pos-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Scan Bill">
      <div className="pos-dialog pos-scan-dialog">
        <header className="pos-dialog-header">
          <div>
            <h2>Scan Bill Barcode</h2>
            <p>Scan or enter the bill barcode to look up the invoice.</p>
          </div>
          <button
            type="button"
            className="pos-dialog-close"
            onClick={() => {
              setBarcode('')
              onClose()
            }}
            aria-label="Close dialog"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1={18} y1={6} x2={6} y2={18} />
              <line x1={6} y1={6} x2={18} y2={18} />
            </svg>
          </button>
        </header>

        <div className="pos-dialog-body">
          {error ? (
            <div className="pos-checkout-error" role="alert">{error}</div>
          ) : null}
          <div className="pos-scan-input">
            <input
              ref={(el) => {
                el?.focus()
              }}
              pos-data="barcode"
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Barcode scanner input"
              placeholder="Scan barcode or enter manually"
              disabled={listening && barcode.length >= 30}
              maxLength={50}
            />
            {listening ? (
              <span className="pos-scan-instruction">Place barcode within view,<br/>scan will complete automatically</span>
            ) : null}
          </div>
        </div>

        <footer className="pos-dialog-footer">
          <button type="button" className="pos-dialog-btn" onClick={() => onClose()}>Cancel</button>
          <button type="button" className="pos-dialog-btn primary" onClick={() => onScanResult({ barcode })}>
            {listening ? 'Processing...' : 'Search'}
          </button>
        </footer>
      </div>
    </div>
  )
}