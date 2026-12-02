-- Tables & Floor Plan — SRS-LSRMS-001 upgrade.
-- Adds waiter identity/sections, guest counts, timers, bill printing state and
-- minimum charges without replacing the existing four physical table statuses.
-- The seven SRS service states (Free, Occupied, Ordered, Bill Printed, Paid,
-- Reserved, Cleaning) are derived from these columns in the application layer.

-- Waiter identity is a reference to the existing users table. waiter_name is
-- retained as a display label and for data that predates user accounts.
ALTER TABLE dining_tables ADD COLUMN waiter_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;

-- Active guest count for the current seating (0 when the table is free).
ALTER TABLE dining_tables ADD COLUMN guests INTEGER NOT NULL DEFAULT 0 CHECK (guests BETWEEN 0 AND 20);

-- Service timers: when the seating started (already present) and when the most
-- recent order was placed.
ALTER TABLE dining_tables ADD COLUMN last_order_at TEXT;

-- Backfill the last-order timer for tables that already have order history.
UPDATE dining_tables
   SET last_order_at = (
     SELECT MAX(o.created_at) FROM table_orders o WHERE o.table_id = dining_tables.id
   );

-- Optional per-table minimum charge (feature-gated by the application).
ALTER TABLE dining_tables ADD COLUMN min_charge REAL NOT NULL DEFAULT 0 CHECK (min_charge >= 0);

-- Bill printing is tracked on the order so a table can show "Bill Printed"
-- without changing its physical occupancy state.
ALTER TABLE table_orders ADD COLUMN bill_printed_at TEXT;

CREATE INDEX IF NOT EXISTS idx_dining_tables_waiter ON dining_tables(waiter_user_id);

-- Section assignment: a waiter can be responsible for one or more areas in
-- addition to individual tables.
CREATE TABLE IF NOT EXISTS waiter_sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  zone_id INTEGER NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, zone_id)
);

CREATE INDEX IF NOT EXISTS idx_waiter_sections_user ON waiter_sections(user_id);
CREATE INDEX IF NOT EXISTS idx_waiter_sections_zone ON waiter_sections(zone_id);

-- A section has one responsible waiter at a time; reassignment replaces it.
CREATE UNIQUE INDEX IF NOT EXISTS idx_waiter_sections_zone_unique ON waiter_sections(zone_id);
