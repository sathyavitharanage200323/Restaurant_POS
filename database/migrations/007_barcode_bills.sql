-- Bill Barcode & Lookup module.
-- Adds unique barcode to pos_sales and bill barcodes table.

CREATE TABLE IF NOT EXISTS bill_barcodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sale_id INTEGER NOT NULL UNIQUE REFERENCES pos_sales(id) ON DELETE CASCADE,
  barcode TEXT NOT NULL UNIQUE,
  generated_at TEXT NOT NULL DEFAULT (datetime('now')),
  scanned_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_barcodes_sale ON bill_barcodes(sale_id);
CREATE INDEX IF NOT EXISTS idx_barcodes_barcode ON bill_barcodes(barcode);
CREATE INDEX IF NOT EXISTS idx_barcodes_generated ON bill_barcodes(generated_at);
CREATE INDEX IF NOT EXISTS idx_barcodes_scanned ON bill_barcodes(scanned_at);
