-- Money is stored as whole cents. Computers store decimals approximately, so
-- REAL rupees can drift by a cent over many totals; integer cents cannot.
-- Rs. 12.50 is stored as 1250.
--
-- Each column is multiplied first, then renamed to <name>_cents. The services
-- convert with toCents() when saving and toRupees() when reading, so the
-- screens keep receiving rupees.

-- pos_sales
UPDATE pos_sales SET subtotal = ROUND(subtotal * 100);
ALTER TABLE pos_sales RENAME COLUMN subtotal TO subtotal_cents;
UPDATE pos_sales SET service_charge = ROUND(service_charge * 100);
ALTER TABLE pos_sales RENAME COLUMN service_charge TO service_charge_cents;
UPDATE pos_sales SET tax_amount = ROUND(tax_amount * 100);
ALTER TABLE pos_sales RENAME COLUMN tax_amount TO tax_amount_cents;
UPDATE pos_sales SET discount_amount = ROUND(discount_amount * 100);
ALTER TABLE pos_sales RENAME COLUMN discount_amount TO discount_amount_cents;
UPDATE pos_sales SET total = ROUND(total * 100);
ALTER TABLE pos_sales RENAME COLUMN total TO total_cents;
UPDATE pos_sales SET tendered_amount = ROUND(tendered_amount * 100);
ALTER TABLE pos_sales RENAME COLUMN tendered_amount TO tendered_amount_cents;
UPDATE pos_sales SET change_amount = ROUND(change_amount * 100);
ALTER TABLE pos_sales RENAME COLUMN change_amount TO change_amount_cents;

-- pos_sale_lines
UPDATE pos_sale_lines SET unit_price = ROUND(unit_price * 100);
ALTER TABLE pos_sale_lines RENAME COLUMN unit_price TO unit_price_cents;
UPDATE pos_sale_lines SET line_total = ROUND(line_total * 100);
ALTER TABLE pos_sale_lines RENAME COLUMN line_total TO line_total_cents;

-- order_lines
UPDATE order_lines SET unit_price = ROUND(unit_price * 100);
ALTER TABLE order_lines RENAME COLUMN unit_price TO unit_price_cents;

-- table_orders (including the delivery columns added in migration 009)
UPDATE table_orders SET discount_amount = ROUND(discount_amount * 100);
ALTER TABLE table_orders RENAME COLUMN discount_amount TO discount_amount_cents;
UPDATE table_orders SET service_charge = ROUND(service_charge * 100);
ALTER TABLE table_orders RENAME COLUMN service_charge TO service_charge_cents;
UPDATE table_orders SET tax_amount = ROUND(tax_amount * 100);
ALTER TABLE table_orders RENAME COLUMN tax_amount TO tax_amount_cents;
UPDATE table_orders SET platform_order_total = ROUND(platform_order_total * 100);
ALTER TABLE table_orders RENAME COLUMN platform_order_total TO platform_order_total_cents;
UPDATE table_orders SET delivery_fee = ROUND(delivery_fee * 100);
ALTER TABLE table_orders RENAME COLUMN delivery_fee TO delivery_fee_cents;
UPDATE table_orders SET service_fee = ROUND(service_fee * 100);
ALTER TABLE table_orders RENAME COLUMN service_fee TO service_fee_cents;
UPDATE table_orders SET tax_fee = ROUND(tax_fee * 100);
ALTER TABLE table_orders RENAME COLUMN tax_fee TO tax_fee_cents;

-- bill_splits / bill_split_lines
UPDATE bill_splits SET amount = ROUND(amount * 100);
ALTER TABLE bill_splits RENAME COLUMN amount TO amount_cents;
UPDATE bill_split_lines SET amount = ROUND(amount * 100);
ALTER TABLE bill_split_lines RENAME COLUMN amount TO amount_cents;

-- dining_tables
UPDATE dining_tables SET min_charge = ROUND(min_charge * 100);
ALTER TABLE dining_tables RENAME COLUMN min_charge TO min_charge_cents;

-- products: seeded as whole rupees, so multiply too or every price drops 100x.
UPDATE products SET price = ROUND(price * 100);
ALTER TABLE products RENAME COLUMN price TO price_cents;
UPDATE products SET cost_price = ROUND(cost_price * 100);
ALTER TABLE products RENAME COLUMN cost_price TO cost_price_cents;
