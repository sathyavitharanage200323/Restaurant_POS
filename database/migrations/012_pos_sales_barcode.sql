-- Migration 007 promised a barcode on pos_sales in its comment but only
-- created the bill_barcodes table. createPosSale() writes pos_sales.barcode,
-- so without this column every POS sale fails with "no such column: barcode".

ALTER TABLE pos_sales ADD COLUMN barcode TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_pos_sales_barcode ON pos_sales(barcode);
