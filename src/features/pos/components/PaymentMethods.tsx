import type { PaymentMethodKey } from '../types'
import { PosIcon, type PosIconName } from './PosIcon'

const ACTIONS: Array<{ label: string; icon: PosIconName }> = [
  { label: 'Recall', icon: 'clock' },
  { label: 'Hold', icon: 'layers' },
  { label: 'Save', icon: 'check' },
  { label: 'Void', icon: 'close' },
]

const METHODS: Array<{ key: PaymentMethodKey; label: string; icon: PosIconName }> = [
  { key: 'cash', label: 'Cash Tender', icon: 'cash' },
  { key: 'lanka-qr', label: 'LankaQR', icon: 'qr' },
  { key: 'card', label: 'Card', icon: 'card' },
]

interface PaymentMethodsProps {
  value: PaymentMethodKey
  onChange: (key: PaymentMethodKey) => void
}

export function PaymentMethods({ value, onChange }: PaymentMethodsProps) {
  return (
    <section className="ledger-section payment-section" aria-label="Payment">
      <div className="payment-actions">
        {ACTIONS.map((action) => (
          <button key={action.label} type="button" title={`${action.label} (demo)`}>
            <PosIcon name={action.icon} size={14} />
            {action.label}
          </button>
        ))}
      </div>

      <div className="payment-methods" role="group" aria-label="Payment method">
        {METHODS.map((method) => (
          <button
            key={method.key}
            type="button"
            className={`payment-method${value === method.key ? ' is-selected' : ''}`}
            onClick={() => onChange(method.key)}
            aria-pressed={value === method.key}
          >
            <PosIcon name={method.icon} size={16} />
            <span>{method.label}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="charge-button"
        title="Visual demo only — no payment is processed"
      >
        <PosIcon name="bolt" size={16} />
        CHARGE &amp; PAY
      </button>
    </section>
  )
}
