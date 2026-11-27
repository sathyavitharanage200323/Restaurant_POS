import { useEffect, useMemo, useRef } from 'react'

import {
  BottomCategoryBar,
  BillSummary,
  CategoryFilters,
  CurrentLedger,
  MenuSearch,
  OrderTypeSelector,
  POSStatusBar,
  POSTopBar,
  POSSidebar,
  PaymentMethods,
  ProductGrid,
  QuickServe,
} from './components'
import {
  CATEGORIES,
  FILTER_CHIPS,
  PRODUCTS,
  QUICK_SERVE_ITEMS,
} from './data/sampleData'
import { usePosOrder } from './hooks/usePosOrder'
import { usePosUi } from './hooks/usePosUi'

export function POSPage() {
  const order = usePosOrder()
  const ui = usePosUi()
  const searchRef = useRef<HTMLInputElement>(null)
  const setOrderType = ui.setOrderType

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

      if (event.key === 'F1') {
        event.preventDefault()
        setOrderType('dine-in')
      } else if (event.key === 'F2') {
        event.preventDefault()
        setOrderType('takeaway')
      } else if (event.key === 'F3') {
        event.preventDefault()
        setOrderType('delivery')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setOrderType])

  return (
    <div className="pos-shell">
      <POSSidebar active={ui.sidebar} onChange={ui.setSidebar} />

      <div className="pos-app">
        <POSTopBar />

        <div className="pos-workspace">
          <main className="pos-menu-pane">
            <div className="menu-control-stack">
              <OrderTypeSelector value={ui.orderType} onChange={ui.setOrderType} />
              <MenuSearch
                value={ui.search}
                onChange={ui.setSearch}
                voiceActive={ui.voiceActive}
                onVoiceToggle={() => ui.setVoiceActive((current) => !current)}
                inputRef={searchRef}
              />
              {ui.showFilters ? (
                <CategoryFilters
                  chips={FILTER_CHIPS}
                  activeChip={ui.activeChip}
                  onChange={ui.setActiveChip}
                />
              ) : null}
            </div>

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

        <div className="pos-bottom-bar">
          <BottomCategoryBar
            categories={CATEGORIES}
            active={ui.category}
            onSelect={ui.setCategory}
            itemCount={filteredProducts.length}
            filterActive={ui.showFilters}
            onFilter={() => ui.setShowFilters((current) => !current)}
          />
          <POSStatusBar sessionId="SES-2409-01" bufferCount={0} />
        </div>
      </div>
    </div>
  )
}
