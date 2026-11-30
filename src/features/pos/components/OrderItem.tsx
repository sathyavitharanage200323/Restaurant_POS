import { useState } from 'react'

import { formatLkr } from '../../../utils/currency'
import type { OrderLine } from '../types'
import { FoodImage } from './FoodImage'
import { PosIcon } from './PosIcon'

interface OrderItemProps {
  line: OrderLine
  onIncrease: (id: string) => void
  onDecrease: (id: string) => void
  onRemove: (id: string) => void
  onUpdateModifier: (id: string, modifier: string) => void
}

export function OrderItem({
  line,
  onIncrease,
  onDecrease,
  onRemove,
  onUpdateModifier,
}: OrderItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(line.modifiers[0] ?? '')

  const commitModifier = () => {
    onUpdateModifier(line.id, draft)
    setEditing(false)
  }

  return (
    <article className="order-item">
      <FoodImage className="order-item-image" src={line.image} alt={line.name} />

      <div className="order-item-body">
        <div className="order-item-title">
          <strong>{line.name}</strong>
          <button
            type="button"
            className="mini-icon-button"
            title="Edit modifier"
            aria-label={`Edit modifier for ${line.name}`}
            onClick={() => setEditing((current) => !current)}
          >
            <PosIcon name="edit" size={14} />
          </button>
        </div>

        {editing ? (
          <input
            className="modifier-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitModifier}
            onKeyDown={(event) => {
              if (event.key === 'Enter') commitModifier()
            }}
            aria-label={`Modifier for ${line.name}`}
            placeholder="Order Note..."
          />
        ) : (
          <span className="order-modifier">
            {line.modifiers.length > 0 ? line.modifiers.join(' · ') : 'Standard'}
          </span>
        )}

        <div className="order-item-controls">
          <div className="quantity-control">
            <button
              type="button"
              onClick={() => onDecrease(line.id)}
              aria-label={`Decrease ${line.name} quantity`}
            >
              <PosIcon name="minus" size={12} />
            </button>
            <span>{line.quantity}</span>
            <button
              type="button"
              onClick={() => onIncrease(line.id)}
              aria-label={`Increase ${line.name} quantity`}
            >
              <PosIcon name="plus" size={12} />
            </button>
          </div>
          <strong>{formatLkr(line.unitPrice * line.quantity)}</strong>
        </div>
      </div>

      <button
        type="button"
        className="mini-icon-button remove-button"
        onClick={() => onRemove(line.id)}
        title="Remove item"
        aria-label={`Remove ${line.name}`}
      >
        <PosIcon name="trash" size={14} />
      </button>
    </article>
  )
}
