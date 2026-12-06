import { useMemo, useState } from 'react'

import { AppIcon } from '../../components/common/AppIcon'
import type { AuthIdentity } from '../../types/electron-api'
import './inventory.css'

interface InventoryPageProps {
  token: string | null
  identity: AuthIdentity | null
}

type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock' | 'not_tracked'

interface StockItem {
  id: number
  sku: string
  name: string
  category: string
  stockTracked: boolean
  stockQty: number
  reorderLevel: number
  unit: string
  updatedAt: string
}

const DEMO_STOCK: StockItem[] = [
  { id: 1, sku: 'RM-001', name: 'Basmati Rice', category: 'Raw Materials', stockTracked: true, stockQty: 42, reorderLevel: 15, unit: 'kg', updatedAt: '2026-12-04T08:30:00Z' },
  { id: 2, sku: 'RM-002', name: 'Chicken Breast', category: 'Raw Materials', stockTracked: true, stockQty: 8, reorderLevel: 10, unit: 'kg', updatedAt: '2026-12-04T07:45:00Z' },
  { id: 3, sku: 'RM-003', name: 'Cheese', category: 'Raw Materials', stockTracked: true, stockQty: 0, reorderLevel: 5, unit: 'kg', updatedAt: '2026-12-03T18:10:00Z' },
  { id: 4, sku: 'BV-001', name: 'Coca-Cola 330ml', category: 'Beverages', stockTracked: true, stockQty: 96, reorderLevel: 24, unit: 'cans', updatedAt: '2026-12-04T09:00:00Z' },
  { id: 5, sku: 'BV-002', name: 'Bottled Water', category: 'Beverages', stockTracked: true, stockQty: 18, reorderLevel: 20, unit: 'bottles', updatedAt: '2026-12-04T09:00:00Z' },
  { id: 6, sku: 'DS-001', name: 'Chocolate Cake Slice', category: 'Desserts', stockTracked: false, stockQty: 0, reorderLevel: 0, unit: 'pcs', updatedAt: '2026-12-02T12:00:00Z' },
  { id: 7, sku: 'SP-001', name: 'Chili Powder', category: 'Spices', stockTracked: true, stockQty: 6, reorderLevel: 3, unit: 'kg', updatedAt: '2026-12-04T06:20:00Z' },
  { id: 8, sku: 'PK-001', name: 'Takeaway Containers', category: 'Packaging', stockTracked: true, stockQty: 140, reorderLevel: 50, unit: 'pcs', updatedAt: '2026-12-04T08:00:00Z' },
]

function getStatus(item: StockItem): StockStatus {
  if (!item.stockTracked) return 'not_tracked'
  if (item.stockQty <= 0) return 'out_of_stock'
  if (item.stockQty <= item.reorderLevel) return 'low_stock'
  return 'in_stock'
}

function statusLabel(status: StockStatus): string {
  switch (status) {
    case 'in_stock': return 'In stock'
    case 'low_stock': return 'Low stock'
    case 'out_of_stock': return 'Out of stock'
    case 'not_tracked': return 'Not tracked'
  }
}

function formatDate(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d)
}

export function InventoryPage({ token, identity }: InventoryPageProps) {
  const [items, setItems] = useState<StockItem[]>(DEMO_STOCK)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StockStatus | 'all'>('all')
  const [adjustingId, setAdjustingId] = useState<number | null>(null)
  const [adjustDelta, setAdjustDelta] = useState(0)

  const canManage = !!token && (identity?.permissions.includes('inventory.manage') ?? false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const status = getStatus(item)
      if (statusFilter !== 'all' && status !== statusFilter) return false
      if (!q) return true
      return [item.sku, item.name, item.category].some((f) => f.toLowerCase().includes(q))
    })
  }, [items, query, statusFilter])

  const stats = useMemo(() => {
    const tracked = items.filter((i) => i.stockTracked)
    return {
      total: items.length,
      tracked: tracked.length,
      low: tracked.filter((i) => getStatus(i) === 'low_stock').length,
      out: tracked.filter((i) => getStatus(i) === 'out_of_stock').length,
    }
  }, [items])

  const applyAdjust = (id: number) => {
    if (!canManage || adjustDelta === 0) return
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id || !item.stockTracked) return item
        const nextQty = Math.max(0, item.stockQty + adjustDelta)
        return { ...item, stockQty: nextQty, updatedAt: new Date().toISOString() }
      }),
    )
    setAdjustingId(null)
    setAdjustDelta(0)
  }

  return (
    <div className="inventory-page">
      <header className="inventory-header">
        <div>
          <h1>Inventory / Stock</h1>
          <p>
            Track stock levels, spot low inventory, and adjust quantities.
            {!token ? ' Preview mode uses demo stock data.' : !canManage ? ' View-only access.' : ''}
          </p>
        </div>
      </header>

      <section className="inventory-stats" aria-label="Inventory summary">
        <div className="inventory-stat"><span>Total items</span><strong>{stats.total}</strong></div>
        <div className="inventory-stat"><span>Tracked</span><strong>{stats.tracked}</strong></div>
        <div className="inventory-stat is-warn"><span>Low stock</span><strong>{stats.low}</strong></div>
        <div className="inventory-stat is-danger"><span>Out of stock</span><strong>{stats.out}</strong></div>
      </section>

      <div className="inventory-toolbar">
        <label className="inventory-search">
          <AppIcon name="search" size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search SKU, name, category..." />
        </label>
        <select className="inventory-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StockStatus | 'all')}>
          <option value="all">All statuses</option>
          <option value="in_stock">In stock</option>
          <option value="low_stock">Low stock</option>
          <option value="out_of_stock">Out of stock</option>
          <option value="not_tracked">Not tracked</option>
        </select>
      </div>

      <div className="inventory-table-wrap">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Qty</th>
              <th>Reorder</th>
              <th>Status</th>
              <th>Updated</th>
              <th>Adjust</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} className="inventory-empty">No inventory items match your filters.</td></tr>
            ) : filtered.map((item) => {
              const status = getStatus(item)
              const adjusting = adjustingId === item.id
              return (
                <tr key={item.id}>
                  <td>
                    <div className="inventory-item-name">
                      <strong>{item.name}</strong>
                      <span>{item.sku}</span>
                    </div>
                  </td>
                  <td>{item.category}</td>
                  <td>{item.stockTracked ? `${item.stockQty} ${item.unit}` : '—'}</td>
                  <td>{item.stockTracked ? `${item.reorderLevel} ${item.unit}` : '—'}</td>
                  <td><span className={`inventory-badge is-${status}`}>{statusLabel(status)}</span></td>
                  <td>{formatDate(item.updatedAt)}</td>
                  <td>
                    {!item.stockTracked ? (
                      <span className="inventory-muted">—</span>
                    ) : adjusting ? (
                      <div className="inventory-adjust">
                        <input
                          type="number"
                          value={adjustDelta}
                          onChange={(e) => setAdjustDelta(Number(e.target.value))}
                          aria-label={`Adjust ${item.name}`}
                        />
                        <button type="button" className="inventory-action" onClick={() => applyAdjust(item.id)} disabled={!canManage || adjustDelta === 0}>Apply</button>
                        <button type="button" className="inventory-action ghost" onClick={() => { setAdjustingId(null); setAdjustDelta(0) }}>Cancel</button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="inventory-action"
                        onClick={() => { setAdjustingId(item.id); setAdjustDelta(0) }}
                        disabled={!canManage}
                        title={canManage ? 'Adjust stock' : 'Requires inventory.manage permission'}
                      >
                        Adjust
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
