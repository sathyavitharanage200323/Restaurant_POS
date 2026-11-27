import { AppIcon } from '../../../components/common/AppIcon'
import { formatLkr } from '../../../utils/currency'
import type { FeaturedItem } from '../types'
import { DemoBadge } from './DemoBadge'

interface FeaturedMenuItemProps {
  item: FeaturedItem
  onPrevious: () => void
  onNext: () => void
}

export function FeaturedMenuItem({ item, onPrevious, onNext }: FeaturedMenuItemProps) {
  return (
    <section className="dash-card dash-featured-panel">
      <header className="dash-panel-header">
        <div>
          <h2>Featured Menu Item</h2>
          <span>Promotional preview</span>
        </div>
        <DemoBadge />
      </header>

      <div className="dash-featured-image">
        <img src={item.image} alt={item.name} loading="lazy" />
        <span>{item.tag}</span>
      </div>

      <div className="dash-featured-copy">
        <strong>{item.name}</strong>
        <p>{item.description}</p>
        <div className="dash-featured-footer">
          <span>{formatLkr(item.price)}</span>
          <div className="dash-featured-controls">
            <button type="button" onClick={onPrevious} aria-label="Previous featured item">
              <AppIcon name="chevronLeft" size={14} />
            </button>
            <button type="button" onClick={onNext} aria-label="Next featured item">
              <AppIcon name="chevronRight" size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
