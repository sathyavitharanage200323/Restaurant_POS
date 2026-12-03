-- Product catalog module (menu management).
-- Adds product_categories and products tables with archive support,
-- categories management, image/price/stock fields, and audit support.

CREATE TABLE IF NOT EXISTS product_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  category_id INTEGER NOT NULL REFERENCES product_categories(id) ON DELETE RESTRICT,
  price INTEGER NOT NULL CHECK (price >= 0),
  cost_price INTEGER NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
  image_ref TEXT,
  badge TEXT,
  tags_json TEXT NOT NULL DEFAULT '[]',
  modifiers_json TEXT NOT NULL DEFAULT '[]',
  is_available INTEGER NOT NULL DEFAULT 1,
  stock_tracked INTEGER NOT NULL DEFAULT 0,
  stock_qty INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_archived ON products(is_archived);
CREATE INDEX IF NOT EXISTS idx_products_available ON products(is_available);
CREATE INDEX IF NOT EXISTS idx_products_category_archived ON product_categories(is_archived);
CREATE INDEX IF NOT EXISTS idx_products_tag ON products(tags_json);
CREATE INDEX IF NOT EXISTS idx_product_categories_key ON product_categories(key);

-- Seed categories from existing POS data
INSERT OR IGNORE INTO product_categories (key, name, description, sort_order, is_archived) VALUES
  ('hot-dishes', 'Hot Dishes', 'Hot main dishes', 1, 0),
  ('cold-dishes', 'Cold Dishes', 'Cold dishes and salads', 2, 0),
  ('appetizer', 'Appetizer', 'Appetizers and starters', 3, 0),
  ('dessert', 'Dessert', 'Desserts and sweets', 4, 0),
  ('beverage', 'Beverages', 'Drinks and coffee', 5, 0);

-- Seed products matching the existing POS catalog
INSERT OR IGNORE INTO products (sku, name, description, category_id, price, cost_price, image_ref, badge, tags_json, modifiers_json, is_available, stock_tracked, stock_qty, is_archived, sort_order) VALUES
  ('KT-101', 'Seafood Cheese Kottu', 'Chopped roti, prawns, calamari, melting cheese', 1, 2450, 850, 'seafood-cheese-kottu', 'Chef\'s Pick', '[\"most-ordered\",\"spiced\"]', '[\"Extra cheese\",\"Extra spicy\"]', 1, 0, 0, 0, 1),
  ('FR-204', 'Chicken Fried Rice Combo', 'Wok fried rice, crispy chicken, garlic sauce', 1, 1850, 700, 'chicken-fried-rice', 'Combo', '[\"most-ordered\",\"quick\"]', '[\"Extra egg\",\"No onion\"]', 1, 0, 0, 0, 1),
  ('PR-318', 'Devilled Negombo Prawns', 'Tiger prawns, capsicum, chilli and tomato glaze', 2, 2200, 950, 'devilled-negombo-prawns', 'Popular', '[\"most-ordered\",\"spiced\"]', '[\"Medium spice\",\"Extra chilli\"]', 1, 0, 0, 0, 1),
  ('DR-402', 'Ceylon Spiced Iced Coffee', 'Cold brewed coffee, cinnamon, cardamom, milk', 3, 850, 300, 'spiced-iced-coffee', 'Artisan', ['beverage','plant-based'], ['Less sugar','Extra ice'], 1, 0, 0, 0, 1),
  ('BR-511', 'Mutton Dum Biriyani', 'Slow-cooked mutton, basmati rice, fried shallots', 1, 3100, 1200, 'mutton-dum-biriyani', 'Signature', ['most-ordered'], ['Extra gravy','Extra raisins'], 1, 0, 0, 0, 1),
  ('DS-607', 'Steamed Kithul Wattalappam', 'Kithul treacle custard, coconut, cardamom', 4, 650, 250, 'kithul-wattalappam', 'Local Classic', ['plant-based','quick'], ['Extra kithul drizzle'], 1, 0, 0, 0, 1);