-- Customers: auto-update updated_at whenever a customer row changes.
-- SQLite has no ON UPDATE CURRENT_TIMESTAMP, so a trigger is required.
CREATE TRIGGER IF NOT EXISTS trg_customers_updated_at
AFTER UPDATE ON customers
FOR EACH ROW
BEGIN
  UPDATE customers SET updated_at = datetime('now') WHERE id = OLD.id;
END;
