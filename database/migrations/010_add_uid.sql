-- Global identifiers for records that will sync between a branch and head office.
--
-- A branch numbers its rows 1, 2, 3... so two branches would both have
-- "order 5" in the cloud. `uid` is a random 128-bit value, unique across every
-- branch, and never reused. Local `id` columns stay exactly as they are: the
-- application keeps using them. Insert triggers fill `uid` when the writer
-- does not supply one, so no existing INSERT statement has to change.

ALTER TABLE pos_sales ADD COLUMN uid TEXT;
UPDATE pos_sales SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_pos_sales_uid ON pos_sales(uid);
CREATE TRIGGER IF NOT EXISTS trg_pos_sales_uid AFTER INSERT ON pos_sales WHEN NEW.uid IS NULL
BEGIN
  UPDATE pos_sales SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE pos_sale_lines ADD COLUMN uid TEXT;
UPDATE pos_sale_lines SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_pos_sale_lines_uid ON pos_sale_lines(uid);
CREATE TRIGGER IF NOT EXISTS trg_pos_sale_lines_uid AFTER INSERT ON pos_sale_lines WHEN NEW.uid IS NULL
BEGIN
  UPDATE pos_sale_lines SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE table_orders ADD COLUMN uid TEXT;
UPDATE table_orders SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_table_orders_uid ON table_orders(uid);
CREATE TRIGGER IF NOT EXISTS trg_table_orders_uid AFTER INSERT ON table_orders WHEN NEW.uid IS NULL
BEGIN
  UPDATE table_orders SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE order_lines ADD COLUMN uid TEXT;
UPDATE order_lines SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_order_lines_uid ON order_lines(uid);
CREATE TRIGGER IF NOT EXISTS trg_order_lines_uid AFTER INSERT ON order_lines WHEN NEW.uid IS NULL
BEGIN
  UPDATE order_lines SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE bill_splits ADD COLUMN uid TEXT;
UPDATE bill_splits SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_bill_splits_uid ON bill_splits(uid);
CREATE TRIGGER IF NOT EXISTS trg_bill_splits_uid AFTER INSERT ON bill_splits WHEN NEW.uid IS NULL
BEGIN
  UPDATE bill_splits SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE bill_split_lines ADD COLUMN uid TEXT;
UPDATE bill_split_lines SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_bill_split_lines_uid ON bill_split_lines(uid);
CREATE TRIGGER IF NOT EXISTS trg_bill_split_lines_uid AFTER INSERT ON bill_split_lines WHEN NEW.uid IS NULL
BEGIN
  UPDATE bill_split_lines SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE table_merges ADD COLUMN uid TEXT;
UPDATE table_merges SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_table_merges_uid ON table_merges(uid);
CREATE TRIGGER IF NOT EXISTS trg_table_merges_uid AFTER INSERT ON table_merges WHEN NEW.uid IS NULL
BEGIN
  UPDATE table_merges SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE table_merge_members ADD COLUMN uid TEXT;
UPDATE table_merge_members SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_table_merge_members_uid ON table_merge_members(uid);
CREATE TRIGGER IF NOT EXISTS trg_table_merge_members_uid AFTER INSERT ON table_merge_members WHEN NEW.uid IS NULL
BEGIN
  UPDATE table_merge_members SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE reservations ADD COLUMN uid TEXT;
UPDATE reservations SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_reservations_uid ON reservations(uid);
CREATE TRIGGER IF NOT EXISTS trg_reservations_uid AFTER INSERT ON reservations WHEN NEW.uid IS NULL
BEGIN
  UPDATE reservations SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE customers ADD COLUMN uid TEXT;
UPDATE customers SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_uid ON customers(uid);
CREATE TRIGGER IF NOT EXISTS trg_customers_uid AFTER INSERT ON customers WHEN NEW.uid IS NULL
BEGIN
  UPDATE customers SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE table_activity ADD COLUMN uid TEXT;
UPDATE table_activity SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_table_activity_uid ON table_activity(uid);
CREATE TRIGGER IF NOT EXISTS trg_table_activity_uid AFTER INSERT ON table_activity WHEN NEW.uid IS NULL
BEGIN
  UPDATE table_activity SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE audit_logs ADD COLUMN uid TEXT;
UPDATE audit_logs SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_audit_logs_uid ON audit_logs(uid);
CREATE TRIGGER IF NOT EXISTS trg_audit_logs_uid AFTER INSERT ON audit_logs WHEN NEW.uid IS NULL
BEGIN
  UPDATE audit_logs SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE zones ADD COLUMN uid TEXT;
UPDATE zones SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_zones_uid ON zones(uid);
CREATE TRIGGER IF NOT EXISTS trg_zones_uid AFTER INSERT ON zones WHEN NEW.uid IS NULL
BEGIN
  UPDATE zones SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE dining_tables ADD COLUMN uid TEXT;
UPDATE dining_tables SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_dining_tables_uid ON dining_tables(uid);
CREATE TRIGGER IF NOT EXISTS trg_dining_tables_uid AFTER INSERT ON dining_tables WHEN NEW.uid IS NULL
BEGIN
  UPDATE dining_tables SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE waiter_sections ADD COLUMN uid TEXT;
UPDATE waiter_sections SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_waiter_sections_uid ON waiter_sections(uid);
CREATE TRIGGER IF NOT EXISTS trg_waiter_sections_uid AFTER INSERT ON waiter_sections WHEN NEW.uid IS NULL
BEGIN
  UPDATE waiter_sections SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE users ADD COLUMN uid TEXT;
UPDATE users SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_uid ON users(uid);
CREATE TRIGGER IF NOT EXISTS trg_users_uid AFTER INSERT ON users WHEN NEW.uid IS NULL
BEGIN
  UPDATE users SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE product_categories ADD COLUMN uid TEXT;
UPDATE product_categories SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_categories_uid ON product_categories(uid);
CREATE TRIGGER IF NOT EXISTS trg_product_categories_uid AFTER INSERT ON product_categories WHEN NEW.uid IS NULL
BEGIN
  UPDATE product_categories SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;

ALTER TABLE products ADD COLUMN uid TEXT;
UPDATE products SET uid = lower(hex(randomblob(16)));
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_uid ON products(uid);
CREATE TRIGGER IF NOT EXISTS trg_products_uid AFTER INSERT ON products WHEN NEW.uid IS NULL
BEGIN
  UPDATE products SET uid = lower(hex(randomblob(16))) WHERE rowid = NEW.rowid;
END;
