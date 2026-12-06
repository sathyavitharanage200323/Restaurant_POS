import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { getElectronApi, unwrap } from '../../services/ipc'
import type { PosSaleRecord } from '../../types/electron-api'
import { formatLkr } from '../../utils/currency'
import { settingString } from '../shell/hooks/useAppSettings'
import { useDeviceStatus } from '../shell/hooks/useDeviceStatus'
import {
  BillSummary,
  CategorySidebar,
  CurrentLedger,
  MenuSearch,
  OrderTypeSelector,
  POSStatusBar,
  POSTopBar,
  PaymentMethods,
  ProductGrid,
  QuickServe,
} from './components'
import { CheckoutDialog, type CheckoutPayload } from './components/CheckoutDialog'
import { RecallDialog } from './components/RecallDialog'
import {
  CATEGORIES,
  FILTER_CHIPS,
  QUICK_SERVE_ITEMS,
} from './data/sampleData'
import { usePosOrder } from './hooks/usePosOrder'
import { usePosUi } from './hooks/usePosUi'
import { useProductCatalog } from './hooks/useProductCatalog'
import type { HeldOrder } from './types'

<<<<<<< HEAD
import { getProductCategories, getProductsForAdmin, preview } from '../../products/services/menuApi'
=======
interface POSPageProps {
  token?: string | null
  settings?: Record<string, unknown>
}
>>>>>>> origin

const HELD_ORDERS_KEY = 'lankaserve.pos.held-orders'

function readHeldOrders(): HeldOrder[] {
  try {
    const raw = localStorage.getItem(HELD_ORDERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as HeldOrder[]) : []
  } catch {
    return []
  }
}

function writeHeldOrders(orders: HeldOrder[]) {
  try {
    localStorage.setItem(HELD_ORDERS_KEY, JSON.stringify(orders))
  } catch {
    // ignore storage failures
  }
}

function createHeldLabel(orderType: string, count: number) {
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date())
  return `${orderType} · ${count} item${count === 1 ? '' : 's'} · ${time}`
}

function boolSetting(settings: Record<string, unknown>, key: string, fallback: boolean): boolean {
  return typeof settings[key] === 'boolean' ? (settings[key] as boolean) : fallback
}
function numSetting(settings: Record<string, unknown>, key: string, fallback: number): number {
  return typeof settings[key] === 'number' && Number.isFinite(settings[key] as number) ? (settings[key] as number) : fallback
}

export function POSPage({ token = null, settings = {} }: POSPageProps) {
  const billing = {
    taxEnabled: boolSetting(settings, 'billing.taxEnabled', true),
    taxRate: numSetting(settings, 'billing.taxRate', 8),
    serviceChargeEnabled: boolSetting(settings, 'billing.serviceChargeEnabled', true),
    serviceChargeRate: numSetting(settings, 'billing.serviceChargeRate', 10),
    cashRounding: (['none', 'up', 'down', 'nearest'].includes(String(settings['billing.cashRounding']))
      ? String(settings['billing.cashRounding'])
      : 'none') as 'none' | 'up' | 'down' | 'nearest',
    loyaltyRewardRate: 0,
  }
  const order = usePosOrder(billing)
  const ui = usePosUi()
  const { products } = useProductCatalog()
  const searchRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<{ stop: () => void } | null>(null)
  const setOrderType = ui.setOrderType
  const addQuickServe = order.addQuickServe

  const [heldOrders, setHeldOrders] = useState<HeldOrder[]>(readHeldOrders)
  const [recallOpen, setRecallOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [completedSale, setCompletedSale] = useState<PosSaleRecord | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const terminalId = settingString(settings, 'terminal.id', 'TERM-01')
  const { kds, printer } = useDeviceStatus(settings)

  useEffect(() => {
    writeHeldOrders(heldOrders)
  }, [heldOrders])

  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 2400)
    return () => window.clearTimeout(t)
  }, [notice])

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

  const stopVoice = useCallback(() => {
    recognitionRef.current?.stop()
    recognitionRef.current = null
    ui.setVoiceActive(false)
  }, [ui])

  const handleVoiceToggle = useCallback(() => {
    if (ui.voiceActive) {
      stopVoice()
      return
    }

    const SpeechRecognitionCtor =
      (window as Window & { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition ??
      (window as Window & { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition

    if (!SpeechRecognitionCtor) {
      setNotice('Voice search is not supported in this browser.')
      return
    }

    const recognition = new SpeechRecognitionCtor()
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim()
      if (transcript) {
        ui.setSearch(transcript)
        setNotice(`Voice search: "${transcript}"`)
      }
    }
    recognition.onerror = () => {
      setNotice('Voice search could not capture audio.')
      stopVoice()
    }
    recognition.onend = () => {
      recognitionRef.current = null
      ui.setVoiceActive(false)
    }
    recognitionRef.current = recognition
    ui.setVoiceActive(true)
    try {
      recognition.start()
    } catch {
      setNotice('Unable to start voice search.')
      stopVoice()
    }
  }, [stopVoice, ui])

  useEffect(() => () => stopVoice(), [stopVoice])

  const holdCurrentOrder = useCallback((source: 'hold' | 'save') => {
    if (order.lines.length === 0) {
      setNotice('No items to hold.')
      return
    }
    const entry: HeldOrder = {
      id: `hold-${Date.now()}`,
      label: createHeldLabel(ui.orderType, order.itemCount),
      orderType: ui.orderType,
      paymentMethod: ui.paymentMethod,
      lines: order.lines.map((line) => ({ ...line, modifiers: [...line.modifiers] })),
      createdAt: new Date().toISOString(),
    }
    setHeldOrders((current) => [entry, ...current])
    order.clearOrder()
    setNotice(source === 'save' ? 'Order saved to held tickets.' : 'Order moved to held tickets.')
  }, [order, ui.orderType, ui.paymentMethod])

  const handleRecall = useCallback((held: HeldOrder) => {
    if (order.lines.length > 0) {
      const ok = window.confirm('Replace the current order with the selected held ticket?')
      if (!ok) return
    }
    order.replaceLines(held.lines)
    ui.setOrderType(held.orderType)
    ui.setPaymentMethod(held.paymentMethod)
    setHeldOrders((current) => current.filter((item) => item.id !== held.id))
    setRecallOpen(false)
    setNotice('Held ticket recalled.')
  }, [order, ui])

  const handleDeleteHeld = useCallback((id: string) => {
    setHeldOrders((current) => current.filter((item) => item.id !== id))
  }, [])

  const handleVoid = useCallback(() => {
    if (order.lines.length === 0) {
      setNotice('No items to void.')
      return
    }
    const ok = window.confirm('Void the current order? This will clear all items.')
    if (!ok) return
    order.clearOrder()
    setNotice('Current order voided.')
  }, [order])

  const handleClear = useCallback(() => {
    if (order.lines.length === 0) return
    const ok = window.confirm('Clear all items from the current order?')
    if (!ok) return
    order.clearOrder()
    setNotice('Order cleared.')
  }, [order])

  const handleCheckoutComplete = useCallback(async (payload: CheckoutPayload) => {
    setCheckoutBusy(true)
    setCheckoutError(null)
    try {
      const result = await getElectronApi().pos.createSale(token ?? '', {
        orderType: ui.orderType,
        paymentMethod: ui.paymentMethod,
        subtotal: order.totals.subtotal,
        serviceCharge: order.totals.serviceCharge,
        taxAmount: order.totals.governmentTax,
        discountAmount: order.totals.loyaltyReward,
        total: order.totals.payable,
        tenderedAmount: payload.tenderedAmount,
        paymentReference: payload.paymentReference,
        terminalId,
        lines: order.lines.map((line) => ({
          productId: line.productId,
          name: line.name,
          unitPrice: line.unitPrice,
          quantity: line.quantity,
          modifiers: line.modifiers,
        })),
      })
      const sale = unwrap(result)
      setCompletedSale(sale)
      order.clearOrder()
      setCheckoutOpen(false)
      setNotice(`Payment completed. Receipt ${sale.receiptNo}`)
    } catch (cause) {
      setCheckoutError(cause instanceof Error ? cause.message : 'Unable to complete payment.')
    } finally {
      setCheckoutBusy(false)
    }
  }, [order, terminalId, token, ui.orderType, ui.paymentMethod])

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
  }, [addQuickServe, setOrderType])

  return (
    <div className="pos-shell">
      <div className="pos-app">
        <header className="pos-command-header">
          <POSTopBar />
          <OrderTypeSelector value={ui.orderType} onChange={ui.setOrderType} />
          <MenuSearch
            value={ui.search}
            onChange={ui.setSearch}
            voiceActive={ui.voiceActive}
            onVoiceToggle={handleVoiceToggle}
            inputRef={searchRef}
          />
        </header>

        {notice ? <div className="pos-notice" role="status" aria-live="polite">{notice}</div> : null}

        <div className="pos-workspace">
          <CategorySidebar
            categories={CATEGORIES}
            activeCategory={ui.category}
            onCategoryChange={ui.setCategory}
            chips={FILTER_CHIPS}
            activeChip={ui.activeChip}
            onChipChange={ui.setActiveChip}
          />

          <main className="pos-menu-pane">
            <div className="pos-menu-pane-head">
              <div>
                <h2 className="pos-menu-title">Menu</h2>
                <p className="pos-menu-subtitle">{filteredProducts.length} items available</p>
              </div>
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
              onClear={handleClear}
              onUpdateModifier={order.updateModifier}
            />
            <BillSummary
              totals={order.totals}
              serviceChargeLabel={billing.serviceChargeEnabled ? `${billing.serviceChargeRate}%` : 'Disabled'}
              taxLabel={billing.taxEnabled ? `${billing.taxRate}%` : 'Disabled'}
            />
            <PaymentMethods
              value={ui.paymentMethod}
              onChange={ui.setPaymentMethod}
              onRecall={() => setRecallOpen(true)}
              onHold={() => holdCurrentOrder('hold')}
              onSave={() => holdCurrentOrder('save')}
              onVoid={handleVoid}
              onCheckout={() => { setCheckoutError(null); setCheckoutOpen(true) }}
              hasItems={order.lines.length > 0}
              heldCount={heldOrders.length}
            />
          </aside>
        </div>

        <POSStatusBar
          sessionId={`SES-${terminalId}`}
          terminalId={terminalId}
          bufferCount={heldOrders.length}
          kds={{ state: kds.state, label: kds.label, detail: kds.detail }}
          printer={{ state: printer.state, label: printer.label, detail: printer.detail }}
        />

        <RecallDialog
          open={recallOpen}
          orders={heldOrders}
          onClose={() => setRecallOpen(false)}
          onRecall={handleRecall}
          onDelete={handleDeleteHeld}
        />

        <CheckoutDialog
          open={checkoutOpen}
          totals={order.totals}
          method={ui.paymentMethod}
          busy={checkoutBusy}
          error={checkoutError}
          onClose={() => { if (!checkoutBusy) { setCheckoutOpen(false); setCheckoutError(null) } }}
          onComplete={handleCheckoutComplete}
        />

        {completedSale ? (
          <div className="pos-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Payment receipt">
            <div className="pos-dialog">
              <header className="pos-dialog-header">
                <div>
                  <h2>Payment Complete</h2>
                  <p>Receipt {completedSale.receiptNo}</p>
                </div>
                <button type="button" className="pos-dialog-close" onClick={() => setCompletedSale(null)} aria-label="Close receipt">Close</button>
              </header>
              <div className="pos-dialog-body">
                <div className="pos-checkout-summary">
                  <div className="pos-checkout-row"><span>Receipt</span><strong>{completedSale.receiptNo}</strong></div>
                  <div className="pos-checkout-row"><span>Method</span><strong>{completedSale.paymentMethod}</strong></div>
                  <div className="pos-checkout-row"><span>Terminal</span><strong>{completedSale.terminalId ?? terminalId}</strong></div>
                  <div className="pos-checkout-row"><span>Cashier</span><strong>{completedSale.cashierName ?? '—'}</strong></div>
                  <div className="pos-checkout-row is-total"><span>Total paid</span><strong>{formatLkr(completedSale.total)}</strong></div>
                  {completedSale.paymentMethod === 'cash' ? (
                    <>
                      <div className="pos-checkout-row"><span>Tendered</span><strong>{formatLkr(completedSale.tenderedAmount)}</strong></div>
                      <div className="pos-checkout-row"><span>Change</span><strong>{formatLkr(completedSale.changeAmount)}</strong></div>
                    </>
                  ) : (
                    <div className="pos-checkout-row"><span>Reference</span><strong>{completedSale.paymentReference ?? '—'}</strong></div>
                  )}
                </div>
                <div className="pos-held-list">
                  {completedSale.lines.map((line, idx) => (
                    <div key={`${line.name}-${idx}`} className="pos-held-item">
                      <div className="pos-held-meta">
                        <strong>{line.name}</strong>
                        <span>{line.quantity} × {formatLkr(line.unitPrice)}{line.modifiers.length ? ` · ${line.modifiers.join(', ')}` : ''}</span>
                      </div>
                      <strong>{formatLkr(line.lineTotal)}</strong>
                    </div>
                  ))}
                </div>
              </div>
              <footer className="pos-dialog-footer">
                <button type="button" className="pos-dialog-btn" onClick={() => window.print()}>Print</button>
                <button type="button" className="pos-dialog-btn primary" onClick={() => setCompletedSale(null)}>New Order</button>
              </footer>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
