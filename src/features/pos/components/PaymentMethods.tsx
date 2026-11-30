import type { PaymentMethodKey } from '../types'
import { PosIcon, type PosIconName } from './PosIcon'

const ACTIONS: Array<{ key: string; label: string; icon: PosIconName }> = [
  { key: 'recall', label: 'Recall', icon: 'clock' },
  { key: 'hold', label: 'Hold', icon: 'layers' },
  { key: 'save', label: 'Save', icon: 'check' },
  { key: 'void', label: 'Void', icon: 'close' },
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
          <button
            key={action.key}
            type="button"
            className={`payment-action payment-action-${action.key} has-tooltip`}
            title={`${action.label} (demo)`}
            data-tooltip={`${action.label} (demo)`}
            aria-label={`${action.label} (demo)`}
          >
            <PosIcon name={action.icon} size={14} />
            <span>{action.label}</span>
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
        <PosIcon name="arrowRight" size={18} />
        Continue to Payment
      </button>
    </section>
  )
}
