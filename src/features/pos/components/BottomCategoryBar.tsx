import type { CategoryOption, CategoryKey } from '../types'
import { PosIcon } from './PosIcon'

interface BottomCategoryBarProps {
  categories: CategoryOption[]
  active: CategoryKey
  onSelect: (key: CategoryKey) => void
  itemCount: number
  filterActive: boolean
  onFilter: () => void
}

export function BottomCategoryBar({
  categories,
  active,
  onSelect,
  itemCount,
  filterActive,
  onFilter,
}: BottomCategoryBarProps) {
  return (
    <nav className="bottom-category-bar" aria-label="Menu categories">
      <div className="bottom-categories">
        {categories.map((category) => (
          <button
            key={category.key}
            type="button"
            className={`bottom-category${active === category.key ? ' is-active' : ''}`}
            onClick={() => onSelect(category.key)}
            aria-current={active === category.key ? 'true' : undefined}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="bottom-bar-actions">
        <button
          type="button"
          className={`bottom-filter-button${filterActive ? ' is-active' : ''}`}
          onClick={onFilter}
          title="Toggle quick filters"
        >
          <PosIcon name="filter" size={14} />
          Filter
        </button>
        <span className="bottom-count">{itemCount} items shown</span>
        <button type="button" className="pay-now-button" title="Pay Now (demo)">
          <PosIcon name="cash" size={14} />
          Pay Now
        </button>
      </div>
    </nav>
  )
}
