import type { CategoryKey, CategoryOption, FilterChip } from '../types'
import { CategoryFilters } from './CategoryFilters'
import { PosIcon } from './PosIcon'

interface FilterRailProps {
  categories: CategoryOption[]
  activeCategory: CategoryKey
  onCategoryChange: (key: CategoryKey) => void
  chips: FilterChip[]
  activeChip: string | null
  onChipChange: (key: string | null) => void
  showChips: boolean
  onToggleChips: () => void
  itemCount: number
}

export function FilterRail({
  categories,
  activeCategory,
  onCategoryChange,
  chips,
  activeChip,
  onChipChange,
  showChips,
  onToggleChips,
  itemCount,
}: FilterRailProps) {
  return (
    <div className="filter-rail">
      <div className="filter-rail-scroll">
        {categories.map((category) => {
          const active = activeCategory === category.key
          return (
            <button
              key={category.key}
              type="button"
              className={`filter-pill${active ? ' is-active' : ''}`}
              onClick={() => onCategoryChange(category.key)}
              aria-current={active ? 'true' : undefined}
            >
              {category.label}
            </button>
          )
        })}

        {showChips ? (
          <>
            <span className="filter-divider" aria-hidden="true" />
            <CategoryFilters chips={chips} activeChip={activeChip} onChange={onChipChange} />
          </>
        ) : null}
      </div>

      <div className="filter-rail-actions">
        <button
          type="button"
          className={`filter-toggle${showChips ? ' is-active' : ''}`}
          onClick={onToggleChips}
          aria-pressed={showChips}
          title="Toggle quick filters"
        >
          <PosIcon name="filter" size={14} />
        </button>
        <span className="filter-count">{itemCount} shown</span>
      </div>
    </div>
  )
}
