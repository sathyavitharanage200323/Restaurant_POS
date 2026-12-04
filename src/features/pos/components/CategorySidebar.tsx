import type { CategoryKey, CategoryOption, FilterChip } from '../types'

interface CategorySidebarProps {
  categories: CategoryOption[]
  activeCategory: CategoryKey
  onCategoryChange: (key: CategoryKey) => void
  chips: FilterChip[]
  activeChip: string | null
  onChipChange: (key: string | null) => void
}

export function CategorySidebar({
  categories,
  activeCategory,
  onCategoryChange,
  chips,
  activeChip,
  onChipChange,
}: CategorySidebarProps) {
  return (
    <aside className="pos-category-sidebar" aria-label="Menu categories">
      <div className="pos-category-sidebar-head">
        <strong>Menu</strong>
        <span>Categories</span>
      </div>

      <div className="pos-category-list" role="tablist" aria-label="Categories">
        {categories.map((category) => {
          const active = activeCategory === category.key
          return (
            <button
              key={category.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={`pos-category-tab${active ? ' is-active' : ''}`}
              onClick={() => onCategoryChange(category.key)}
            >
              <span className="pos-category-tab-label">{category.label}</span>
            </button>
          )
        })}
      </div>

      <div className="pos-category-filters">
        <div className="pos-category-sidebar-head">
          <strong>Filters</strong>
          <span>Quick picks</span>
        </div>
        <div className="pos-category-chip-list">
          {chips.map((chip) => {
            const active = activeChip === chip.key
            return (
              <button
                key={chip.key}
                type="button"
                className={`pos-category-chip${active ? ' is-active' : ''}`}
                onClick={() => onChipChange(active ? null : chip.key)}
                aria-pressed={active}
              >
                {chip.label}
              </button>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
