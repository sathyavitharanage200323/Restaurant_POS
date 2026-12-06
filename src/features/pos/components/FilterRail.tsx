import { useEffect, useRef } from 'react'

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
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      if (el.scrollWidth <= el.clientWidth) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <div className="filter-rail">
      <div className="filter-rail-scroll" ref={scrollRef}>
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
