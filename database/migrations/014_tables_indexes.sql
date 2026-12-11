-- The tables screen reads "the latest few orders for each table and each
-- customer" and "the latest activity per table". Without these indexes SQLite
-- scanned the whole order history to find them, so the screen got slower every
-- day the restaurant traded.

-- Per-table and per-customer history, newest first.
CREATE INDEX IF NOT EXISTS idx_table_orders_table_recent
  ON table_orders(table_id, created_at, id);
CREATE INDEX IF NOT EXISTS idx_table_orders_customer
  ON table_orders(customer_id, created_at, id);

-- Open orders only. `isActiveOrderStatus()` treats new/preparing/ready as open;
-- refunded and merged are closed too, so they stay out of this index.
CREATE INDEX IF NOT EXISTS idx_table_orders_open
  ON table_orders(status) WHERE status IN ('new', 'preparing', 'ready');

-- Activity history is read "latest 30 per table"; the old index lacked id, so
-- ties on created_at forced a sort. Replaces idx_table_activity_table.
CREATE INDEX IF NOT EXISTS idx_table_activity_recent
  ON table_activity(table_id, created_at, id);

-- Drop indexes that only repeat a UNIQUE column, or the leading column of a
-- UNIQUE index that SQLite already maintains:
--   * sale_id / barcode / employee_id / sku / key are declared UNIQUE
--   * (split_id, order_line_id) and (merge_id, table_id) and (user_id, zone_id)
--     start with the column the separate index covers
--   * idx_table_activity_table is superseded by idx_table_activity_recent
DROP INDEX IF EXISTS idx_barcodes_sale;
DROP INDEX IF EXISTS idx_barcodes_barcode;
DROP INDEX IF EXISTS idx_employees_id;
DROP INDEX IF EXISTS idx_products_sku;
DROP INDEX IF EXISTS idx_product_categories_key;
DROP INDEX IF EXISTS idx_split_lines_split;
DROP INDEX IF EXISTS idx_merge_members_merge;
DROP INDEX IF EXISTS idx_waiter_sections_user;
DROP INDEX IF EXISTS idx_waiter_sections_zone;
DROP INDEX IF EXISTS idx_table_activity_table;
