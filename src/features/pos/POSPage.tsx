import { useEffect, useMemo, useRef } from 'react'

import {
  BillSummary,
  CurrentLedger,
  FilterRail,
  MenuSearch,
  OrderTypeSelector,
  POSStatusBar,
  POSTopBar,
  POSSidebar,
  PaymentMethods,
  ProductGrid,
  QuickServe,
} from './components'

import { usePosOrder } from './hooks/usePosOrder'
import { usePosUi } from './hooks/usePosUi'
import { useAuth } from '../../hooks/useAuth'
import { useFeatureFlags } from '../../hooks/useFeatureFlags'
import { useToast } from '../../hooks/useToast'

import { getProductCategories, getProductsForAdmin, preview } from '../../products/services/menuApi'

export function POSPage() {
  const { token } = useAuth()
  const { isEnabled } = useFeatureFlags(token)
  const toast = useToast()

  // Fetch products and categories from shared DB on mount
  const [dbProducts, setDbProducts] = useState<ProductView[]>([])
  const [dbCategories, setDbCategories] = useState<CategoryView[]>([])

  useEffect(() => {
    async function load() {
      try {
        const [cats, prods] = await Promise.all([
          getProductCategories(token),
          getProductsForAdmin(token),
        ])
        setDbCategories(cats)
        setDbProducts(prods)
      } catch (e: any) {
        toast({ title: 'Error', description: e?.message ?? 'Failed to load products.', variant: 'destructive' })
      }
    }
    load()
  }, [token])

  const order = usePosOrder()
  const ui = usePosUi()
  const searchRef = useRef<HTMLInputElement>(null)
  const setOrderType = ui.setOrderType
  const addQuickServe = order.addQuickServe

  const filteredProducts = useMemo(() => {
    const query = ui.search.trim().toLowerCase()
    const chipTag = ui.activeChip
      ? FILTER_CHIPS.find((chip) => chip.key === ui.activeChip)?.tag
      : undefined

    // Use DB products if available, otherwise fall back to sample data
    const allProducts = dbProducts.length > 0 ? dbProducts : PRODUCTS

    return allProducts.filter((product) => {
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
  }, [ui.activeChip, ui.category, ui.search, dbProducts.length])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }

      if (event.key === 'F1') {
        event.preventDefault()
        setOrderType('dine-in')
      } else if (event.key === 'F2') {
        event.preventDefault()
        setOrderType('takeaway')
      } else if (event.key === 'F3') {
        event.preventDefault()
        setOrderType('delivery')
      } else if (event.key === 'F4') {
        event.preventDefault()
        setOrderType('express-bar')
      } else if (event.key === 'F5' || event.key === 'F6' || event.key === 'F7' || event.key === 'F8') {
        const item = QUICK_SERVE_ITEMS.find((quickItem) => quickItem.shortcut === event.key)
        if (item) {
          event.preventDefault()
          addQuickServe(item)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [addQuickServe])

  return (
    <div className="pos-shell">
      <POSSidebar active={ui.sidebar} onChange={ui.setSidebar} />

      <div className="pos-app">
        <header className="pos-command-header">
          <POSTopBar />
          <OrderTypeSelector value={ui.orderType} onChange={ui.setOrderType} />
          <MenuSearch
            value={ui.search}
            onChange={ui.setSearch}
            voiceActive={ui.voiceActive}
            onVoiceToggle={() => ui.setVoiceActive((current) => !current)}
            inputRef={searchRef}
          />
        </header>

        <div className="pos-workspace">
          <main className="pos-menu-pane">
            <FilterRail
              categories={dbCategories.length > 0 ? dbCategories : CATEGORIES}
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

            <ProductGrid products={filteredProducts} onAdd={order.addProduct} />
            <QuickServe items={QUICK_SERVE_ITEMS} onAdd={order.addQuickServe} />
          </main>

          <aside className="pos-ledger" aria-label="Order ledger and payment">
            <CurrentLedger
              lines={order.lines}
              itemCount={order.itemCount}
              onIncrease={order.increaseQuantity}
              onDecrease={order.decreaseQuantity}
              onRemove={order.removeLine}
              onClear={order.clearOrder}
              onUpdateModifier={order.updateModifier}
            />
            <BillSummary totals={order.totals} />
            <PaymentMethods
              value={ui.paymentMethod}
              onChange={ui.setPaymentMethod}
            />
          </aside>
        </div>

        <POSStatusBar sessionId="SES-2409-01" bufferCount={0} />
      </div>
    </div>
  )
}