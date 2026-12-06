import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { CATEGORIES, FILTER_CHIPS } from '../pos/data/sampleData'
import { usePosUi } from '../pos/hooks/usePosUi'
import { useProductCatalog } from '../pos/hooks/useProductCatalog'
import { FilterRail } from '../pos/components/FilterRail'
import { MenuSearch } from '../pos/components/MenuSearch'
import { ProductGrid } from '../pos/components/ProductGrid'
import { AddMenuItemDialog } from './AddMenuItemDialog'
import './ProductsPage.css'

export function ProductsPage() {
  const navigate = useNavigate()
  const ui = usePosUi()
  const searchRef = useRef<HTMLInputElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const { products, addProduct } = useProductCatalog()
  const [addOpen, setAddOpen] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [showScrollDown, setShowScrollDown] = useState(false)
  const [isScrollable, setIsScrollable] = useState(false)

  const filteredProducts = useMemo(() => {
    const query = ui.search.trim().toLowerCase()
    const chipTag = ui.activeChip
      ? FILTER_CHIPS.find((chip) => chip.key === ui.activeChip)?.tag
      : undefined

    return products.filter((product) => {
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
  }, [products, ui.activeChip, ui.category, ui.search])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const el = gridRef.current
    if (!el) return
    const update = () => {
      const canScroll = el.scrollHeight > el.clientHeight + 8
      setIsScrollable(canScroll)
      setShowScrollTop(el.scrollTop > 40)
      setShowScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 40)
    }
    update()
    const raf = window.requestAnimationFrame(update)
    window.addEventListener('resize', update)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', update)
    }
  }, [filteredProducts.length])

  return (
    <div className="products-page">
      <div className="products-header">
        <div className="products-header-copy">
          <h1>Products / Menu</h1>
          <p>Browse, filter, and manage the menu catalog with a clean POS-ready layout.</p>
        </div>
        <div className="products-header-actions">
          <button type="button" className="products-add-btn" onClick={() => setAddOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add New Menu Item
          </button>
        </div>
      </div>

      <div className="products-body">
        <div className="products-controls">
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
            showVoiceButton={false}
          />
        </div>

        <div
          className="products-grid-wrap"
          ref={gridRef}
          onScroll={(e) => {
            const el = e.currentTarget
            const canScroll = el.scrollHeight > el.clientHeight + 8
            setIsScrollable(canScroll)
            setShowScrollTop(el.scrollTop > 40)
            setShowScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 40)
          }}
        >
          <ProductGrid
            products={filteredProducts}
            onAdd={() => {
              navigate('/pos')
            }}
          />
        </div>
      </div>

      {isScrollable ? (
        <div className="products-scroll-controls" aria-label="Scroll controls">
          <button
            type="button"
            className="products-scroll-btn"
            aria-label="Scroll up"
            title="Scroll up"
            onClick={() => gridRef.current?.scrollBy({ top: -360, behavior: 'smooth' })}
            disabled={!showScrollTop}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
          <button
            type="button"
            className="products-scroll-btn"
            aria-label="Scroll down"
            title="Scroll down"
            onClick={() => gridRef.current?.scrollBy({ top: 360, behavior: 'smooth' })}
            disabled={!showScrollDown}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      ) : null}

      <AddMenuItemDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addProduct}
      />
    </div>
  )
}
