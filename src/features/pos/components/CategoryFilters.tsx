import type { FilterChip } from '../types'

interface CategoryFiltersProps {
  chips: FilterChip[]
  activeChip: string | null
  onChange: (key: string | null) => void
}

export function CategoryFilters({ chips, activeChip, onChange }: CategoryFiltersProps) {
  return (
    <div className="category-filters" role="group" aria-label="Quick menu filters">
      {chips.map((chip) => {
        const active = activeChip === chip.key
        return (
          <button
            key={chip.key}
            type="button"
            className={`filter-chip${active ? ' is-active' : ''}`}
            onClick={() => onChange(active ? null : chip.key)}
            aria-pressed={active}
          >
            {chip.label}
          </button>
        )
      })}
    </div>
  )
}
