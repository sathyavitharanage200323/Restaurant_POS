# Tables & Floor Plan — Grid View and Reservations Panel Redesign

This change adds a third floor-view mode (a card grid) sitting between the existing list view and the edit-mode canvas, and replaces the reservations panel's tab-based layout with a search-bar + filter-pill + time-grouped list design. The grid view pulls in a new optional `reservations` prop on `FloorPlan` to resolve active-reservation names for display on table cards. The CSS additions are appended as a named block below the existing rules, keeping existing selectors untouched.

**Watch for:** `linkedReservation` lookup in the grid view is a linear scan per table per render (confirmed); the status display in `ReservationsPanel` capitalizes the raw status string directly, so any status values not explicitly mapped show their raw DB value to users (confirmed).

**Verdict**: APPROVED

---

## High-level view

The `FloorPlan` component gains a fourth render branch in its view-mode conditional: `!editMode && viewMode === 'floor'` now renders `.tables-grid-view` cards instead of the canvas. The existing `editMode` canvas branch and the `list` branch are structurally unchanged and gated by the same conditionals as before. The `reservations` prop is optional with a `[]` default, so call sites that don't pass it compile without change.

The card grid's status line for `reserved` tables walks the `reservations` array with `.find()` on every render. With a typical restaurant's reservation count this is harmless, but it isn't memoized. For the occupied-table status line, `occupancyStartedAt` is formatted directly inline; `formatTime` gracefully handles null-ish strings by returning them unchanged, so no crash path exists there.

`ReservationsPanel` moves all state local (`searchTerm`, `activeFilter`, `selectedReservationId`) and derives `visible` through `useMemo`. The `_tables` parameter is retained in the signature for interface compatibility and explicitly voided to suppress the unused-variable warning. The status badge renders `r.status` directly for any status not equal to `'seated'`, which means `'upcoming'` appears as-is rather than a user-friendly label.

The new CSS classes are entirely additive and use CSS custom property tokens (`var(--table-available)`, `var(--table-occupied)`, etc.) throughout — no hardcoded colors.

---

<details>
<summary>Issues (2)</summary>

1. **Raw `upcoming` status shown to users** — `ReservationsPanel` renders `r.status` directly for non-seated rows; `'upcoming'` appears as the literal string "upcoming" in the status badge. Map it to a display label (e.g. "Reserved") or use the same `STATUS_LABELS`-style map as the floor plan.

2. **Unmoized `reservations.find()` per table card** — The `linkedReservation` lookup in the grid view runs `.find()` inside a `.map()` with no memoization. Negligible today but should be lifted into a `useMemo`-derived `Map<id, ReservationRecord>` (matching the pattern already used for `activeOrders`) before reservation counts grow.

</details>

---

<details>
<summary>Details</summary>

### Grid view render branch and prop wiring

`FloorPlan`'s conditional render chain is now: empty state → list view → edit-mode canvas → grid view (the new else branch). The order is correct: `editMode` is checked before the grid path, so the canvas is never bypassed when editing is active.

`reservations` is typed `ReservationRecord[] | undefined` with a `= []` destructure default. `TablesPage` passes `snapshot.reservations` directly (confirmed at the call site). The type is consistent with `ReservationRecord` as defined in `types.ts`.

### Status-line construction for table cards

For `occupied` tables the status line prefers `waiterName`, then `occupancyStartedAt` formatted via `formatTime`, then the string `'Occupied'`. For `reserved` tables it looks up `linkedReservation` by `table.activeReservationId` and formats `customerName · time` if found, otherwise falls back through two levels to a bare `'Reserved'`. The fallback chain is complete and correct for all four status values.

The lookup itself:

```ts
const linkedReservation =
  table.activeReservationId !== null
    ? reservations.find((r) => r.id === table.activeReservationId) ?? null
    : null
```

This is an O(n) scan executed once per card per render, inside the `visibleTables.map()`. With 20 tables and 30 reservations this amounts to ~600 comparisons — harmless now, but it diverges from the `activeOrders` pattern (which builds a `Map` in `useMemo` and does O(1) lookup). The inconsistency will matter if reservation counts grow or if the grid is rendered at high frequency.

### Chair decorators

The grid cards render top-row chairs as `Math.min(seats, 4)` and bottom-row chairs as `Math.max(0, seats - 4)`. This gives a visual cue without attempting to replicate the canvas's shape-aware `chairPositions` utility. Tables with more than 8 seats will show 4 chairs on top and 4+ on the bottom; there's no cap on the bottom row, but this is a display affordance, not data.

### Raw status string in ReservationsPanel

The status badge:

```tsx
<span className={`tables-reservation-status is-${r.status}`}>
  {r.status === 'seated' ? 'Checked-in' : r.status}
</span>
```

`'seated'` maps to `'Checked-in'`, but `'upcoming'` renders as `"upcoming"`. The existing CSS class `is-upcoming` styles it correctly, but the visible text is the raw DB value. The floor-plan side uses `STATUS_LABELS` for a consistent pattern; this panel should do the same with a reservation status label map.

### CSS additions and token usage

All new selectors are appended below the `/* ── Grid view ── */` and `/* ── Reservations redesign ── */` comment blocks. Every color reference uses CSS custom properties (`var(--table-available)`, `var(--table-available-soft)`, `var(--primary)`, `var(--accent)`, etc.). No hardcoded hex or rgb values are introduced. The `tables-card-order-badge` uses `var(--accent-text, #fff)` with a fallback, which is the correct approach when `--accent-text` may not be defined in all themes.

### Test coverage

No test files are included in this change. The grid view, the reservation filter logic, the time-grouping, and the `linkedReservation` lookup path are all untested. The filter-pill toggle (activating and deactivating a filter returns to null) and the check-in vs. assign button branch in the action footer are exercisable logic paths with no coverage.

</details>

---

<details>
<summary>File map</summary>

- `src/features/tables/components/FloorPlan.tsx` — added card-grid render branch (`!editMode` floor view) with chair decorators, status lines, and order badges; added `reservations?: ReservationRecord[]` prop
- `src/features/tables/components/ReservationsPanel.tsx` — replaced tab UI with search bar, filter pills, time-grouped list, and bottom action footer; all state local
- `src/features/tables/tables.css` — appended `.tables-grid-view`, `.tables-card`, `.tables-card-*`, `.tables-res-*` classes
- `src/features/tables/TablesPage.tsx` — added `reservations={snapshot.reservations}` to `<FloorPlan>` call site

Full diff: `git diff main -- src/features/tables`

</details>
