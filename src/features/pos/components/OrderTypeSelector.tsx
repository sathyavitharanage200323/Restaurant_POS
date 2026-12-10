import { ORDER_TYPES } from '../data/sampleData'
import type { OrderTypeKey } from '../types'

interface PlatformOption {
  key: 'ubereats' | 'pickme'
  label: string
}

interface OrderTypeSelectorProps {
  value: OrderTypeKey
  onChange: (key: OrderTypeKey) => void
  onPlatformSelect?: (platform: 'ubereats' | 'pickme') => void
  selectedPlatform?: 'ubereats' | 'pickme'
}

export function OrderTypeSelector({
  value,
  onChange,
  onPlatformSelect,
  selectedPlatform,
}: OrderTypeSelectorProps) {
  const deliveryButtonClass = value === 'delivery'
    ? selectedPlatform
      ? 'order-type-button is-selected'
      : 'order-type-button'
    : value === ORDER_TYPES.find((t) => t.key !== 'delivery')?.key
      ? 'order-type-button is-selected'
      : 'order-type-button'

  return (
    <div className="order-type-selector" role="group" aria-label="Order type">
      {ORDER_TYPES.map((type) => {
        if (type.key !== 'delivery') {
          return (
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
          )
        }
        // Delivery type with platform sub-selection
        return (
          <div
            key="delivery"
            className={`order-type-button${deliveryButtonClass}`}
            onClick={(e) => {
              e.stopPropagation()
              if (onPlatformSelect) {
                // Show platform selection dialog
                onPlatformSelect(selectedPlatform ?? 'ubereats')
              } else {
                onChange('delivery')
              }
            }}
            aria-pressed={value === 'delivery'}
            role="button"
            tabIndex={0}
          >
            <span>{type.label}</span>
            <kbd>{type.shortcut}</kbd>
            {selectedPlatform && (
              <span className="order-type-platform-badge">
                {selectedPlatform === 'ubereats' ? 'Uber Eats' : 'PickMe Food'}
              </span>
            )}
          </div>
        )
      })}

      {/* Platform selection dropdown when delivery is active */}
      {value === 'delivery' && onPlatformSelect && selectedPlatform === undefined && (
        <div className="order-type-platform-dropdown" role="menu">
          <button
            className="order-type-platform-button"
            role="menuitem"
            onClick={() => onPlatformSelect('ubereats')}
          >
            Uber Eats
          </button>
          <button
            className="order-type-platform-button"
            role="menuitem"
            onClick={() => onPlatformSelect('pickme')}
          >
            PickMe Food
          </button>
        </div>
      )}
    </div>
  )
}