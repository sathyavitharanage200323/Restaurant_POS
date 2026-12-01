-- Tables & Floor Plan module.
-- Adds zones, tables, customers, reservations, dine-in orders, billing splits,
-- table merges and a durable activity history without replacing foundation data.

CREATE TABLE IF NOT EXISTS zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);

CREATE TABLE IF NOT EXISTS dining_tables (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number TEXT NOT NULL UNIQUE,
  shape TEXT NOT NULL CHECK (shape IN ('round', 'square', 'rectangle')),
  seats INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 20),
  zone_id INTEGER NOT NULL REFERENCES zones(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('available', 'occupied', 'reserved', 'cleaning')),
  x REAL NOT NULL DEFAULT 0 CHECK (x >= 0),
  y REAL NOT NULL DEFAULT 0 CHECK (y >= 0),
  width REAL NOT NULL DEFAULT 84 CHECK (width BETWEEN 56 AND 260),
  height REAL NOT NULL DEFAULT 84 CHECK (height BETWEEN 56 AND 260),
  waiter_name TEXT,
  occupancy_started_at TEXT,
  notes TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dining_tables_zone ON dining_tables(zone_id);
CREATE INDEX IF NOT EXISTS idx_dining_tables_status ON dining_tables(status);

CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  table_id INTEGER REFERENCES dining_tables(id) ON DELETE SET NULL,
  reservation_at TEXT NOT NULL,
  guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 20),
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'seated', 'completed', 'cancelled', 'no_show')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('none', 'pending', 'paid', 'refunded')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_reservations_time ON reservations(reservation_at);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
CREATE INDEX IF NOT EXISTS idx_reservations_table ON reservations(table_id);

ALTER TABLE dining_tables ADD COLUMN active_reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS table_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no TEXT NOT NULL UNIQUE,
  table_id INTEGER REFERENCES dining_tables(id) ON DELETE SET NULL,
  customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
  reservation_id INTEGER REFERENCES reservations(id) ON DELETE SET NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('dine_in', 'takeaway', 'delivery', 'express_bar')),
  status TEXT NOT NULL CHECK (status IN ('new', 'preparing', 'ready', 'completed', 'cancelled', 'refunded', 'merged')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('unpaid', 'partial', 'paid', 'refunded')),
  payment_method TEXT,
  cashier_name TEXT,
  discount_amount REAL NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  service_charge REAL NOT NULL DEFAULT 0 CHECK (service_charge >= 0),
  tax_amount REAL NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  note TEXT,
  is_split INTEGER NOT NULL DEFAULT 0,
  merged_into_order_id INTEGER REFERENCES table_orders(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_table_orders_table_status ON table_orders(table_id, status);
CREATE INDEX IF NOT EXISTS idx_table_orders_created ON table_orders(created_at);
CREATE INDEX IF NOT EXISTS idx_table_orders_merged ON table_orders(merged_into_order_id);

CREATE TABLE IF NOT EXISTS order_lines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES table_orders(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  unit_price REAL NOT NULL CHECK (unit_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  modifier TEXT,
  image_ref TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_order_lines_order ON order_lines(order_id);

CREATE TABLE IF NOT EXISTS bill_splits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  split_no TEXT NOT NULL UNIQUE,
  order_id INTEGER NOT NULL REFERENCES table_orders(id) ON DELETE CASCADE,
  customer_label TEXT NOT NULL,
  amount REAL NOT NULL CHECK (amount >= 0),
  status TEXT NOT NULL CHECK (status IN ('draft', 'paid')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bill_splits_order ON bill_splits(order_id);

CREATE TABLE IF NOT EXISTS bill_split_lines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  split_id INTEGER NOT NULL REFERENCES bill_splits(id) ON DELETE CASCADE,
  order_line_id INTEGER NOT NULL REFERENCES order_lines(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  amount REAL NOT NULL CHECK (amount >= 0),
  UNIQUE (split_id, order_line_id)
);

CREATE INDEX IF NOT EXISTS idx_split_lines_split ON bill_split_lines(split_id);

CREATE TABLE IF NOT EXISTS table_merges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  merge_no TEXT NOT NULL UNIQUE,
  primary_table_id INTEGER NOT NULL REFERENCES dining_tables(id) ON DELETE RESTRICT,
  order_id INTEGER NOT NULL REFERENCES table_orders(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('active', 'closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  closed_at TEXT
);

CREATE TABLE IF NOT EXISTS table_merge_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  merge_id INTEGER NOT NULL REFERENCES table_merges(id) ON DELETE CASCADE,
  table_id INTEGER NOT NULL REFERENCES dining_tables(id) ON DELETE RESTRICT,
  UNIQUE (merge_id, table_id)
);

CREATE INDEX IF NOT EXISTS idx_merge_members_merge ON table_merge_members(merge_id);
CREATE INDEX IF NOT EXISTS idx_merge_members_table ON table_merge_members(table_id);

CREATE TABLE IF NOT EXISTS table_activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_id INTEGER NOT NULL REFERENCES dining_tables(id) ON DELETE CASCADE,
  order_id INTEGER REFERENCES table_orders(id) ON DELETE SET NULL,
  actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  detail_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_table_activity_table ON table_activity(table_id, created_at);
