import { formatLkr } from '../../../utils/currency'
import type { QuickServeItem } from '../types'
import { FoodImage } from './FoodImage'
import { PosIcon } from './PosIcon'

interface QuickServeProps {
  items: QuickServeItem[]
  onAdd: (item: QuickServeItem) => void
}

export function QuickServe({ items, onAdd }: QuickServeProps) {
  return (
    <section className="quick-serve" aria-label="Fast speed-dial">
      <header className="quick-serve-header">
        <div>
          <PosIcon name="bolt" size={14} />
          <strong>Fast Speed-Dial</strong>
          <span>Quick Serve</span>
        </div>
        <small>Tap to add</small>
      </header>
      <div className="quick-serve-grid">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="quick-serve-card"
            onClick={() => onAdd(item)}
            title={`Add ${item.name}`}
          >
            <FoodImage className="quick-serve-image" src={item.image} alt={item.name} />
            <span className="quick-serve-copy">
              <strong>{item.name}</strong>
              <small>{formatLkr(item.price)}</small>
            </span>
            <kbd>{item.shortcut}</kbd>
          </button>
        ))}
      </div>
    </section>
  )
}
