import { ORDER_TYPES } from '../data/sampleData'
import type { OrderTypeKey } from '../types'

interface OrderTypeSelectorProps {
  value: OrderTypeKey
  onChange: (key: OrderTypeKey) => void
}

export function OrderTypeSelector({ value, onChange }: OrderTypeSelectorProps) {
  return (
    <div className="order-type-selector" role="group" aria-label="Order type">
      {ORDER_TYPES.map((type) => (
        <button
          key={type.key}
          type="button"
          className={`order-type-button${value === type.key ? ' is-selected' : ''}`}
          onClick={() => onChange(type.key)}
          aria-pressed={value === type.key}
        >
          <span>{type.label}</span>
          <kbd>{type.shortcut}</kbd>
        </button>
      ))}
    </div>
  )
}
