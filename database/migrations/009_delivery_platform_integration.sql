-- Delivery Platform Integration Module.
-- Adds platform tracking, external order IDs, and webhook event storage
-- for Uber Eats and PickMe Food delivery order integration.

-- Add platform-related columns to table_orders
ALTER TABLE table_orders ADD COLUMN platform TEXT NOT NULL DEFAULT 'pos' CHECK (platform IN ('ubereats', 'pickme', 'pos'));
ALTER TABLE table_orders ADD COLUMN external_order_id TEXT;
ALTER TABLE table_orders ADD COLUMN platform_order_total REAL NOT NULL DEFAULT 0 CHECK (platform_order_total >= 0);
ALTER TABLE table_orders ADD COLUMN platform_payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (platform_payment_status IN ('prepaid', 'unpaid', 'partially_paid', 'paid'));
ALTER TABLE table_orders ADD COLUMN platform_payment_method TEXT;
ALTER TABLE table_orders ADD COLUMN delivery_fee REAL NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0);
ALTER TABLE table_orders ADD COLUMN service_fee REAL NOT NULL DEFAULT 0 CHECK (service_fee >= 0);
ALTER TABLE table_orders ADD COLUMN tax_fee REAL NOT NULL DEFAULT 0 CHECK (tax_fee >= 0);

-- One internal order per platform order id.
CREATE UNIQUE INDEX IF NOT EXISTS idx_table_orders_platform_external
  ON table_orders(platform, external_order_id)
  WHERE external_order_id IS NOT NULL;

-- Create delivery_webhook_events table for durable webhook storage
CREATE TABLE IF NOT EXISTS delivery_webhook_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  platform TEXT NOT NULL CHECK (platform IN ('ubereats', 'pickme')),
  external_order_id TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('order.created', 'order.updated', 'order.accepted', 'order.rejected', 'order.cancelled', 'payment.status')),
  webhook_data JSON NOT NULL,
  signature_verification TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed')),
  processed INTEGER NOT NULL DEFAULT 0,
  processed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(platform, external_order_id)
);

-- Create indexes for webhook event performance
CREATE INDEX IF NOT EXISTS idx_webhook_platform ON delivery_webhook_events(platform);
CREATE INDEX IF NOT EXISTS idx_webhook_external ON delivery_webhook_events(external_order_id);
CREATE INDEX IF NOT EXISTS idx_webhook_processed ON delivery_webhook_events(processed);
CREATE INDEX IF NOT EXISTS idx_webhook_created ON delivery_webhook_events(created_at);

-- Add feature flags for delivery platform integration
INSERT OR IGNORE INTO feature_definitions (key, name, classification, enabled, dependencies_json) VALUES
  ('delivery_platforms', 'Delivery Platforms', 'CORE', 0, '[]'),
  ('ubereats_integration', 'Uber Eats Integration', 'OPTIONAL', 0, '["delivery_platforms"]'),
  ('pickme_integration', 'PickMe Food Integration', 'OPTIONAL', 0, '["delivery_platforms"]');

-- Add preset definitions if needed (optional)
INSERT OR IGNORE INTO preset_definitions (key, name, description) VALUES
  ('delivery_setup', 'Delivery Platform Setup', 'Uber Eats and PickMe Food configuration');