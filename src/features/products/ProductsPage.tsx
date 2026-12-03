import { useEffect, useMemo, useRef } from 'react'

import { CATEGORIES, FILTER_CHIPS, PRODUCTS } from '../pos/data/sampleData'
import { usePosUi } from '../pos/hooks/usePosUi'
import { useNavigate } from 'react-router-dom'

import { FilterRail } from '../pos/components/FilterRail'
import { MenuSearch } from '../pos/components/MenuSearch'
import { ProductGrid } from '../pos/components/ProductGrid'

export function ProductsPage({ onNavigate }: { onNavigate: (view: string) => void }) {
  const navigate = useNavigate()
  const ui = usePosUi()
  const searchRef = useRef<HTMLInputElement>(null)

  // Shared filtering logic (identical to POSPage)
  const filteredProducts = useMemo(() => {
    const query = ui.search.trim().toLowerCase()
    const chipTag = ui.activeChip
      ? FILTER_CHIPS.find((chip) => chip.key === ui.activeChip)?.tag
      : undefined

    return PRODUCTS.filter((product) => {
      const matchesCategory =
        ui.category === 'all' || product.categories.includes(ui.category)
      const matchesChip = !chipTag || product.tags.includes(chipTag)
      const searchableText = [
        product.code,
        product.name,
        product.description,
        ...product.tags,
        ...product.categories,
      ]
        .join(' ')
        .toLowerCase()
      const matchesSearch = !query || searchableText.includes(query)

      return matchesCategory && matchesChip && matchesSearch
    })
  }, [ui.activeChip, ui.category, ui.search])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="products-page">
      <div className="products-header">
        <button
          type="button"
          className="back-button"
          onClick={() => onNavigate('dashboard')}
          aria-label="Back to Dashboard"
        >
          <svg
            width={18}
            height={18}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-4-4l-6 6" />
            <path d="M9 6l6 6l6-6" />
          </svg>
        </button>
        <h1>Products / Menu</h1>
        <div className="header-divider" />
        <button
          type="button"
          className="pos-button"
          onClick={() => onNavigate('pos')}
          aria-label="Open POS"
        >
          Open POS
        </button>
      </div>

      <div className="products-body">
        <FilterRail
          categories={CATEGORIES}
          activeCategory={ui.category}
          onCategoryChange={ui.setCategory}
          chips={FILTER_CHIPS}
          activeChip={ui.activeChip}
          onChipChange={ui.setActiveChip}
          showChips={ui.showFilters}
          onToggleChips={() => ui.setShowFilters((current) => !current)}
          itemCount={filteredProducts.length}
        />

        <MenuSearch
          value={ui.search}
          onChange={ui.setSearch}
          voiceActive={ui.voiceActive}
          onVoiceToggle={() => ui.setVoiceActive((current) => !current)}
          inputRef={searchRef}
        />

        <ProductGrid products={filteredProducts} onAdd={(_product) => {
          // Navigate to POS (no auto-add; POS cart is managed independently)
          navigate('/pos')
        }} />
      </div>
    </div>
  )
}