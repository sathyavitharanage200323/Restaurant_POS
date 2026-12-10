import { PosIcon } from './PosIcon'

const TODAY = new Intl.DateTimeFormat('en-LK', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
}).format(new Date())

interface POSTopBarProps {
  /** Opens the bill scanner so a printed barcode can be looked up again. */
  onScanBill?: () => void
}

export function POSTopBar({ onScanBill }: POSTopBarProps) {
  return (
    <div className="pos-date-strip">
      <PosIcon name="calendar" size={14} />
      <span>{TODAY}</span>
      {onScanBill ? (
        <button
          type="button"
          className="pos-scan-bill"
          onClick={onScanBill}
          title="Scan a printed bill barcode"
        >
          <PosIcon name="qr" size={12} />
          <span>Scan Bill</span>
        </button>
      ) : null}
    </div>
  )
}
