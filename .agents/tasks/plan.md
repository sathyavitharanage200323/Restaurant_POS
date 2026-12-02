# Implementation Plan — Tables & Floor Plan UI Redesign

## Context

- **Build command (TypeScript check):** `npx tsc -b` (runs `tsc -b` per `tsconfig.json` which references `tsconfig.app.json`)
- **Dev server:** `npm run dev` (Vite, localhost:5173)
- **No unit-test framework present** — verification is a clean `tsc -b` (0 errors) plus visual inspection in the dev server.
- **Files to change:** `FloorPlan.tsx`, `ReservationsPanel.tsx`, `tables.css` (append-only).
- **Files to leave untouched:** `TablesPage.tsx`, `types.ts`, `utils.ts`, `TableDetails.tsx`, `Dialogs.tsx`, all other files.

---

## Key facts confirmed by reading source

| Fact | Source |
|---|---|
| `FloorPlan` already renders `viewMode === 'list'` as `.tables-list-view`; `viewMode === 'floor'` renders a free-position canvas; both are inside `.tables-canvas-wrap`. We replace only the floor/non-editMode branch. | `FloorPlan.tsx` lines 240–320 |
| `ReservationRecord.reservationAt` is an ISO string; `formatTime()` handles the `replace(' ', 'T')` guard already. | `utils.ts` `formatTime` |
| `ReservationRecord.status` values: `'upcoming' \| 'seated' \| 'completed' \| 'cancelled' \| 'no_show'`. Design says filter pills map `'reserved'→upcoming` and `'checkedin'→seated`. | `types.ts` |
| `DiningTableRecord.activeReservationId` is `number | null`; we use it to look up the matching `ReservationRecord` for status text. `FloorPlan` already has `reservations` as a prop gap — it doesn't exist. We must pass `reservations` from `TablesPage` — **but the design says keep all existing props interfaces intact**. Solution: add `reservations?: ReservationRecord[]` as an optional prop so the interface stays backward-compatible with `TablesPage` which will need a one-line addition to pass it. | `FloorPlan.tsx` props interface; `TablesPage.tsx` `<FloorPlan ... />` usage |
| `TablesPage` already imports `ReservationRecord`. It passes `snapshot.reservations` to `<ReservationsPanel>` so the same value is available to pass to `<FloorPlan>` with zero extra work. | `TablesPage.tsx` lines 206–220 |
| `tsconfig.app.json` has `noUnusedLocals: true` and `noUnusedParameters: true` — any new import or variable not referenced will fail the build. Every new identifier must be used. | `tsconfig.app.json` |
| CSS vars `--table-available`, `--table-occupied`, `--table-reserved`, `--table-cleaning` and their `-soft` variants are defined in `index.css` and already used in `tables.css`. They are safe to reference in new rules. | Confirmed by `tables.css` existing rules |
| `tables.css` ends mid-rule (file was truncated); the new rules must be appended **after** the last complete rule. The file is append-only — do not modify or remove any existing rule. | `tables.css` read |

---

## Implementation Plan

- [ ] 1. **Add `reservations` optional prop to `FloorPlan` and pass it from `TablesPage`.**

  `FloorPlan` needs access to `ReservationRecord[]` to render the customer name and time in the
  grid-view card status line. Add it as an optional prop (`reservations?: ReservationRecord[]`)
  so the existing call-site in `TablesPage` only needs one new JSX attribute — no breaking change
  to the existing props interface.

  **Files:**
  - `src/features/tables/components/FloorPlan.tsx` — add `reservations?: ReservationRecord[]` to
    `FloorPlanProps`; add the import for `ReservationRecord`; destructure the prop in the function
    signature (default to empty array `reservations = []`).
  - `src/features/tables/TablesPage.tsx` — add `reservations={snapshot.reservations}` to the
    `<FloorPlan ... />` JSX element (single line, after the existing `orders={snapshot.orders}` line).

  **Verify:** `npx tsc -b` — 0 errors.

---

- [ ] 2. **Add the grid-view rendering branch in `FloorPlan.tsx`.**

  Inside the `{visibleTables.length === 0 ? ... : viewMode === 'list' ? ... : ...}` ternary
  (currently the final `:` branch renders the canvas), split the final branch into two:
  - If `editMode === true` → render the existing canvas markup exactly as-is (no change).
  - If `editMode === false` → render a new `.tables-grid-view` card grid.

  **Card grid markup** (inside `.tables-canvas-wrap`, replacing the canvas when `!editMode`):

  ```tsx
  <div className="tables-grid-view">
    {visibleTables.map((table) => {
      const order = activeOrders.get(table.id)
      // Look up the linked reservation for status text
      const linkedReservation = table.activeReservationId !== null
        ? reservations.find((r) => r.id === table.activeReservationId) ?? null
        : null
      // Build the status sub-line
      let statusLine: string
      if (table.status === 'occupied') {
        statusLine = table.waiterName
          ? `${table.waiterName}${table.occupancyStartedAt ? ' · ' + formatTime(table.occupancyStartedAt) : ''}`
          : table.occupancyStartedAt ? formatTime(table.occupancyStartedAt) : 'Occupied'
      } else if (table.status === 'reserved') {
        statusLine = linkedReservation
          ? `${linkedReservation.customerName} · ${formatTime(linkedReservation.reservationAt)}`
          : 'Reserved'
      } else if (table.status === 'cleaning') {
        statusLine = 'Cleaning'
      } else {
        statusLine = 'Free'
      }
      // Chair decorators: show up to 4 seats on top row, remainder on bottom
      const topCount = Math.min(table.seats, 4)
      const botCount = Math.max(0, table.seats - 4)
      return (
        <button
          key={table.id}
          type="button"
          className={[
            'tables-card',
            `is-${table.status}`,
            selectedId === table.id ? 'is-selected' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={() => onSelect(table.id)}
          aria-pressed={selectedId === table.id}
          aria-label={`Table ${table.number}, ${STATUS_LABELS[table.status]}, ${table.seats} seats`}
          title={`${table.number} · ${STATUS_LABELS[table.status]}${table.waiterName ? ' · ' + table.waiterName : ''}`}
        >
          {/* Chair decorators — top */}
          <div className="tables-card-chairs tables-card-chairs-top" aria-hidden="true">
            {Array.from({ length: topCount }).map((_, i) => (
              <span key={i} className="tables-card-chair" />
            ))}
          </div>
          {/* Card body */}
          <div className="tables-card-body">
            <strong>{table.number}</strong>
            <span>{statusLine}</span>
          </div>
          {/* Chair decorators — bottom */}
          {botCount > 0 && (
            <div className="tables-card-chairs tables-card-chairs-bottom" aria-hidden="true">
              {Array.from({ length: botCount }).map((_, i) => (
                <span key={i} className="tables-card-chair" />
              ))}
            </div>
          )}
          {/* Active order badge */}
          {order ? (
            <span className="tables-card-order-badge" title={`Active order ${order.orderNo}`}>
              <AppIcon name="activity" size={9} />
            </span>
          ) : null}
        </button>
      )
    })}
  </div>
  ```

  **Import addition required:** `formatTime` and `STATUS_LABELS` are already imported. `ReservationRecord`
  was added in step 1. No new imports needed beyond what step 1 adds.

  **Exact edit location in `FloorPlan.tsx`:** The current final ternary branch is the block that
  starts with `<div className="tables-canvas-size" ...>`. Wrap the whole `<div className="tables-canvas-size" ...>` block in `{editMode ? ( ... existing canvas ... ) : ( ... new grid ... )}`.

  **Files:**
  - `src/features/tables/components/FloorPlan.tsx`

  **Verify:** `npx tsc -b` — 0 errors. In dev server: floor-view non-edit mode shows card grid;
  clicking "Edit layout" switches back to the draggable canvas; list view still shows the list.

---

- [ ] 3. **Rewrite `ReservationsPanel.tsx` with the new design.**

  Replace the internal state and JSX entirely while keeping the props interface unchanged.
  The existing `ReservationsPanelProps` interface and all five callbacks (`onNew`, `onAssign`,
  `onSeat`, `onCancel`) must remain at their current types.

  **New internal state:**
  ```ts
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<'reserved' | 'checkedin' | null>(null)
  const [selectedReservationId, setSelectedReservationId] = useState<number | null>(null)
  ```

  **Keep these existing imports** (all are still used):
  - `useMemo`, `useState` from `'react'`
  - `AppIcon` from `'../../../components/common/AppIcon'`
  - `DiningTableRecord`, `ReservationRecord` from `'../types'`
  - `formatTime`, `initials` from `'../utils'`

  **Remove** (no longer used): `dateInputValue` import — delete it from the import line.

  **Counts for filter pills:**
  ```ts
  const reservedCount = reservations.filter((r) => r.status === 'upcoming').length
  const checkedInCount = reservations.filter((r) => r.status === 'seated').length
  ```

  **Filtered + sorted list (`useMemo`):**
  ```ts
  const visible = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    return reservations
      .filter((r) => {
        if (r.status === 'cancelled' || r.status === 'completed' || r.status === 'no_show') return false
        if (activeFilter === 'reserved' && r.status !== 'upcoming') return false
        if (activeFilter === 'checkedin' && r.status !== 'seated') return false
        if (term !== '') {
          const haystack = `${r.customerName} ${r.tableName ?? ''}`.toLowerCase()
          if (!haystack.includes(term)) return false
        }
        return true
      })
      .sort((a, b) => a.reservationAt.localeCompare(b.reservationAt))
  }, [reservations, activeFilter, searchTerm])
  ```

  **Time-grouped rendering:** Group `visible` by the hour portion of `reservationAt` before mapping.
  Build a `Map<string, ReservationRecord[]>` keyed by `formatTime` of the start of the hour,
  then iterate `Map.entries()` to render a `.tables-res-time-group` heading before each group.

  ```ts
  // Inside the render, not in useMemo (no perf concern at this scale):
  const groups = new Map<string, ReservationRecord[]>()
  for (const r of visible) {
    const key = formatTime(r.reservationAt)   // "14:30" etc.
    const bucket = groups.get(key) ?? []
    bucket.push(r)
    groups.set(key, bucket)
  }
  ```

  **Selected reservation lookup (for the action bar):**
  ```ts
  const selectedReservation = selectedReservationId !== null
    ? reservations.find((r) => r.id === selectedReservationId) ?? null
    : null
  ```

  **JSX structure:**

  ```tsx
  <section className="tables-panel tables-reservations" aria-label="Reservations">
    {/* ── Header (keep exactly as today) ── */}
    <header className="tables-panel-header">
      <div>
        <h2>Reservations</h2>
        <span>{reservedCount} upcoming today</span>
      </div>
      <button
        type="button"
        className="tables-primary-button tables-primary-compact"
        onClick={onNew}
        disabled={!canManage}
        title={canManage ? 'Create a reservation' : 'Sign in to create reservations'}
      >
        <AppIcon name="plus" size={14} />
        New Reservation
      </button>
    </header>

    {/* ── Search bar ── */}
    <div className="tables-res-search">
      <AppIcon name="search" size={14} />
      <input
        type="search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search guest or table"
        aria-label="Search reservations"
      />
    </div>

    {/* ── Filter pills ── */}
    <div className="tables-res-filter-pills">
      <button
        type="button"
        className={`tables-res-pill${activeFilter === 'reserved' ? ' is-active' : ''}`}
        onClick={() => setActiveFilter(activeFilter === 'reserved' ? null : 'reserved')}
        aria-pressed={activeFilter === 'reserved'}
      >
        Reserved ({reservedCount})
      </button>
      <button
        type="button"
        className={`tables-res-pill${activeFilter === 'checkedin' ? ' is-active' : ''}`}
        onClick={() => setActiveFilter(activeFilter === 'checkedin' ? null : 'checkedin')}
        aria-pressed={activeFilter === 'checkedin'}
      >
        Checked-in ({checkedInCount})
      </button>
    </div>

    {/* ── Reservation list ── */}
    <div className="tables-res-list">
      {visible.length === 0 ? (
        <div className="tables-empty tables-empty-small">
          <AppIcon name="calendar" size={20} />
          <strong>No reservations</strong>
          <span>Try another filter or create a new reservation.</span>
        </div>
      ) : (
        Array.from(groups.entries()).map(([timeLabel, rows]) => (
          <div key={timeLabel}>
            <div className="tables-res-time-group">{timeLabel}</div>
            {rows.map((r) => (
              <div
                key={r.id}
                className={`tables-res-row${selectedReservationId === r.id ? ' is-selected' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedReservationId(r.id === selectedReservationId ? null : r.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSelectedReservationId(r.id === selectedReservationId ? null : r.id)
                  }
                }}
                aria-pressed={selectedReservationId === r.id}
              >
                <span className="tables-res-badge">
                  {r.tableName ? `T${r.tableName.replace(/\D/g, '')}` : initials(r.customerName)}
                </span>
                <span className="tables-res-row-info">
                  <strong>{r.customerName}</strong>
                  <span>{r.guests} person{r.guests !== 1 ? 's' : ''}</span>
                </span>
              </div>
            ))}
          </div>
        ))
      )}
    </div>

    {/* ── Bottom action bar (only when a row is selected) ── */}
    {selectedReservation && canManage ? (
      <div className="tables-res-actions">
        <button
          type="button"
          className="tables-secondary-button"
          onClick={() => {
            onCancel(selectedReservation)
            setSelectedReservationId(null)
          }}
        >
          Cancel
        </button>
        <button
          type="button"
          className="tables-primary-button"
          onClick={() => {
            if (selectedReservation.status === 'upcoming' && selectedReservation.tableId !== null) {
              onSeat(selectedReservation)
            } else {
              onAssign(selectedReservation)
            }
            setSelectedReservationId(null)
          }}
        >
          {selectedReservation.tableId !== null ? 'Check-in' : 'Assign'}
        </button>
      </div>
    ) : null}
  </section>
  ```

  **Badge label logic:** Use `r.tableName` if present to extract the numeric portion (e.g. `"T3"`);
  fall back to `initials(r.customerName)` (which already returns 2 chars). This avoids any
  dependency on the `tables` prop for the badge — `tables` prop is still kept in the signature
  for forward-compatibility but is no longer needed inside the component.
  > **Note:** `tables` prop must remain in the destructured signature to avoid a TypeScript
  "declared but not used parameter" error — prefix it with `_tables` or use it in a comment.
  Actually `noUnusedParameters: true` applies. Solution: keep `tables` referenced via a `void` trick
  or simply retain it in the signature and suppress with `_tables`. **Best approach:** leave
  `tables` in the props interface, do NOT destructure it in the function signature (it will be
  unused). Instead, remove it from destructuring and add `tables: _tables` with an underscore
  prefix, OR don't destructure it and add `// eslint-disable-next-line` — this won't work since
  the project uses oxlint not eslint. **Correct approach for this tsconfig:** prefix the param
  `_tables` in destructuring: `{ reservations, tables: _tables, canManage, onNew, onAssign, onSeat, onCancel }`.
  TypeScript with `noUnusedParameters` respects the `_` prefix convention.

  **Files:**
  - `src/features/tables/components/ReservationsPanel.tsx` — full rewrite of the function body;
    keep the `ReservationsPanelProps` interface and the import block (minus `dateInputValue`).

  **Verify:** `npx tsc -b` — 0 errors.

---

- [ ] 4. **Append new CSS classes to `tables.css`.**

  Append the following block at the very end of `tables.css`. Do not modify any existing rule.

  ```css
  /* ============================================================
     Tables & Floor Plan — Grid view + Reservations redesign
     Appended additions — do not modify rules above this line.
     ============================================================ */

  /* ── Grid view ── */

  .tables-grid-view {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    padding: 10px;
    overflow-y: auto;
    align-items: start;
    width: 100%;
  }

  .tables-card {
    position: relative;
    min-height: 100px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px;
    border: 3px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
    font-family: var(--font-body);
    text-align: center;
    transition: box-shadow 0.14s ease;
    /* button reset */
    appearance: none;
    -webkit-appearance: none;
  }

  .tables-card:hover {
    box-shadow: var(--shadow-xs);
  }

  .tables-card.is-available {
    border-color: var(--table-available);
    background: var(--table-available-soft);
  }

  .tables-card.is-occupied {
    border-color: var(--table-occupied);
    background: var(--table-occupied-soft);
  }

  .tables-card.is-reserved {
    border-color: var(--table-reserved);
    background: var(--table-reserved-soft);
  }

  .tables-card.is-cleaning {
    border-color: var(--table-cleaning);
    background: var(--table-cleaning-soft);
  }

  .tables-card.is-selected {
    box-shadow: 0 0 0 3px var(--accent);
  }

  .tables-card-chairs {
    display: flex;
    gap: 5px;
    justify-content: center;
  }

  .tables-card-chair {
    width: 10px;
    height: 6px;
    border-radius: 3px;
    background: var(--surface-alt);
    border: 1px solid var(--border);
  }

  .tables-card-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    text-align: center;
  }

  .tables-card-body strong {
    font-size: 13px;
    font-weight: 800;
    line-height: 1;
    color: var(--text);
  }

  .tables-card-body span {
    font-size: 9px;
    color: var(--text-muted);
    line-height: 1.3;
    max-width: 80px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tables-card-order-badge {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 16px;
    height: 16px;
    display: grid;
    place-items: center;
    border: 1px solid var(--accent);
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-text, #fff);
  }

  /* ── Reservations redesign ── */

  .tables-res-search {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0 10px;
    height: 36px;
    border-bottom: 1px solid var(--border);
    background: var(--surface-alt);
    color: var(--text-muted);
  }

  .tables-res-search input {
    flex: 1 1 auto;
    min-width: 0;
    border: 0;
    background: transparent;
    color: var(--text);
    font-family: var(--font-body);
    font-size: 10px;
    outline: none;
  }

  .tables-res-filter-pills {
    flex: 0 0 auto;
    display: flex;
    gap: 6px;
    padding: 8px 10px;
    border-bottom: 1px solid var(--border);
  }

  .tables-res-pill {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border: 1px solid var(--border);
    border-radius: 20px;
    background: var(--surface-alt);
    color: var(--text-muted);
    cursor: pointer;
    font-family: var(--font-body);
    font-size: 9px;
    font-weight: 700;
    transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
  }

  .tables-res-pill:hover {
    border-color: var(--primary);
    color: var(--text);
  }

  .tables-res-pill.is-active {
    border-color: var(--primary);
    background: var(--primary);
    color: var(--on-primary);
  }

  .tables-res-list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: 6px 0 10px;
  }

  .tables-res-time-group {
    padding: 4px 12px 2px;
    color: var(--text-muted);
    font-size: 8px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .tables-res-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    cursor: pointer;
    transition: background 0.1s ease;
  }

  .tables-res-row:hover {
    background: var(--surface-alt);
  }

  .tables-res-row.is-selected {
    background: var(--accent-soft);
  }

  .tables-res-badge {
    flex: 0 0 auto;
    width: 28px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--primary-soft);
    color: var(--primary);
    font-size: 9px;
    font-weight: 800;
  }

  .tables-res-row-info {
    flex: 1 1 auto;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .tables-res-row-info strong {
    font-size: 10px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tables-res-row-info span {
    color: var(--text-muted);
    font-size: 9px;
  }

  .tables-res-actions {
    flex: 0 0 auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 7px;
    padding: 8px 10px;
    border-top: 1px solid var(--border);
    background: var(--surface-alt);
  }

  .tables-res-actions .tables-secondary-button,
  .tables-res-actions .tables-primary-button {
    width: 100%;
    justify-content: center;
    min-height: 30px;
    font-size: 10px;
  }
  ```

  **Files:**
  - `src/features/tables/tables.css` — append only.

  **Verify:** `npx tsc -b` — 0 errors (CSS edits don't affect TypeScript). Visual check in
  dev server confirms card grid and reservations panel render with correct colours.

---

## Dependency order

Steps must be executed in order 1 → 2 → 3 → 4:

- Step 1 must precede step 2 (the `reservations` prop must exist before the grid-view JSX references it).
- Step 2 and 3 are independent of each other once step 1 is done, but doing them sequentially is safer so each `tsc -b` check is small.
- Step 4 (CSS) is independent of all JSX steps but should be done last so the visual check in the dev server covers both the grid and the redesigned reservations panel together.

## Post-implementation validation

```
# From the workspace root:
npx tsc -b
# Expected: no output (0 errors)

# Start the dev server and verify visually:
npm run dev
```

Verify in the browser:
1. Floor view (non-edit mode) shows a 3-column card grid with coloured borders.
2. Each card shows table number, status sub-line (waiter+time for occupied, customer+time for reserved, "Free", "Cleaning"), chair dots at top/bottom, and an activity badge when an order is active.
3. Clicking a card selects it (`.is-selected` ring).
4. Clicking "Edit layout" toggles back to the draggable canvas.
5. List view still shows the original list rows.
6. Reservations panel shows search bar, two filter pills, time-grouped list rows, and the action bar only when a row is selected.
