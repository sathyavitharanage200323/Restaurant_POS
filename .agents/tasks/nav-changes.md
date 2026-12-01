# Navigation Changes — nav-changes.md

## Commit
`feat: enable customers, products, inventory, reports, settings nav items`

---

## `src/features/shell/navigation.ts`

Five `implemented` flags flipped from `false` to `true`:

| Key | Location in file |
|---|---|
| `customers` | `customers-products` group, first item |
| `products` | `customers-products` group, second item (UtensilsCrossed icon) |
| `inventory` | `customers-products` group, fourth item |
| `reports` | `business` group, fourth item |
| `settings` | `administration` group, second item |

All other items remain `implemented: false` (kitchen, takeaway, categories, suppliers, employees, sales, payments, branches, users, approvals, features).

---

## `src/App.css`

The POS-view hide rule (selector that keeps only allowed keys visible in the collapsed icon rail) was updated:

**Before:**
```css
.shell-app.has-pos-view
  .shell-nav-item:not([data-nav-key='dashboard']):not([data-nav-key='pos']):not([data-nav-key='orders']):not([data-nav-key='tables']):not([data-nav-key='menu']):not([data-nav-key='inventory']):not([data-nav-key='reports']):not([data-nav-key='settings']) {
  display: none;
}
```

**After:**
```css
.shell-app.has-pos-view
  .shell-nav-item:not([data-nav-key='dashboard']):not([data-nav-key='pos']):not([data-nav-key='orders']):not([data-nav-key='tables']):not([data-nav-key='customers']):not([data-nav-key='products']):not([data-nav-key='inventory']):not([data-nav-key='reports']):not([data-nav-key='settings']) {
  display: none;
}
```

Changes:
- Replaced `data-nav-key='menu'` with `data-nav-key='products'` (matches the actual key used in navigation.ts)
- Added `data-nav-key='customers'`

The full allowlist now covers all 9 target nav keys: `dashboard`, `pos`, `orders`, `tables`, `customers`, `products`, `inventory`, `reports`, `settings`.
