import { useEffect, useRef, useState, type FormEvent } from 'react'

import type { PosSaleRecord } from '../../../types/electron-api'
import { findArchivedBill, readBillArchive } from '../bill-archive'

const FORM_ID = 'pos-bill-scan-form'

interface BillScanDialogProps {
  onClose: () => void
  onFound: (sale: PosSaleRecord) => void
}

/** Look up a previously printed bill by scanning (or typing) its barcode. */
export function BillScanDialog({ onClose, onFound }: BillScanDialogProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const needle = value.trim()
    if (!needle) return

    const bill = findArchivedBill(needle)
    if (!bill) {
      setError(
        readBillArchive().length === 0
          ? 'No bills stored on this terminal yet. Complete a payment first.'
          : `No bill found for "${needle}". Check the barcode and scan again.`,
      )
      return
    }

    onFound(bill)
  }

  return (
    <div className="pos-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Scan bill barcode">
      <div className="pos-dialog pos-scan-bill-dialog">
        <header className="pos-dialog-header">
          <div>
            <h2>Scan Bill</h2>
            <p>Scan the barcode printed on the bill to open its details.</p>
          </div>
          <button type="button" className="pos-dialog-close" onClick={onClose} aria-label="Close bill scanner">
            Close
          </button>
        </header>

        <form id={FORM_ID} className="pos-dialog-body" onSubmit={submit}>
          <label className="pos-print-field-label" htmlFor="pos-bill-scan">Bill barcode</label>
          <input
            id="pos-bill-scan"
            ref={inputRef}
            className="pos-print-scan-input"
            type="text"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setError(null)
            }}
            placeholder="Scan or type the barcode"
            autoComplete="off"
            spellCheck={false}
          />
          {error ? <p className="pos-print-scan-error" role="alert">{error}</p> : null}
        </form>

        <footer className="pos-dialog-footer">
          <button type="button" className="pos-dialog-btn" onClick={onClose}>Cancel</button>
          <button type="submit" form={FORM_ID} className="pos-dialog-btn primary">Open Bill</button>
        </footer>
      </div>
    </div>
  )
}
