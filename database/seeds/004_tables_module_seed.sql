-- Persisted starter data for the Tables & Floor Plan module.
-- This is seed data only; the module reads and writes it through SQLite/IPC.

INSERT OR IGNORE INTO zones (key, name, description, sort_order) VALUES
  ('main_dining', 'Main Dining', 'Primary dining room', 1),
  ('terrace', 'Terrace', 'Covered terrace seating', 2),
  ('outdoor', 'Outdoor', 'Open-air garden seating', 3),
  ('vip_lounge', 'VIP Lounge', 'Private lounge', 4);

INSERT OR IGNORE INTO permissions (key, description) VALUES
  ('tables.manage', 'Create, edit and manage restaurant tables and floor layout'),
  ('reservations.manage', 'Create and assign table reservations'),
  ('billing.reopen', 'Reopen a completed table order'),
  ('billing.print', 'Print table bills and receipts');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('tables.manage', 'reservations.manage', 'billing.reopen', 'billing.print')
WHERE r.key IN ('owner', 'system_admin');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('tables.manage', 'reservations.manage', 'billing.print')
WHERE r.key = 'branch_manager';

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('tables.manage', 'reservations.manage', 'billing.print')
WHERE r.key = 'captain';

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('reservations.manage', 'billing.print')
WHERE r.key IN ('waiter', 'cashier');

INSERT OR IGNORE INTO customers (name, phone, email, notes) VALUES
  ('Nimal Perera', '077 412 8890', 'nimal@example.com', 'Regular guest'),
  ('Ruwan Silva', '076 902 4412', 'ruwan@example.com', NULL),
  ('Kavindi Fernando', '077 730 1184', 'kavindi@example.com', 'Prefers quiet seating'),
  ('Anushka Lee', '071 552 9098', 'anushka@example.com', NULL),
  ('Sunil Jayawardena', '075 884 2201', 'sunil@example.com', 'Birthday booking'),
  ('Priya Wickramasinghe', '077 118 6620', 'priya@example.com', NULL),
  ('Dhammika Pathirana', '076 441 8730', 'dhammika@example.com', NULL),
  ('Walk-in Guest', NULL, NULL, 'Unregistered walk-in'),
  ('Thisara Kumara', '070 221 6684', 'thisara@example.com', NULL),
  ('Sanduni Jayasuriya', '077 905 3371', 'sanduni@example.com', 'Allergic to peanuts');

INSERT OR IGNORE INTO dining_tables (number, shape, seats, zone_id, status, x, y, width, height, waiter_name, occupancy_started_at, notes) VALUES
  ('T-01', 'round', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'occupied', 105, 88, 84, 84, 'K. Perera', datetime('now', '-26 minutes'), 'Window side'),
  ('T-02', 'round', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'available', 295, 88, 84, 84, NULL, NULL, NULL),
  ('T-03', 'round', 2, (SELECT id FROM zones WHERE key = 'main_dining'), 'reserved', 485, 88, 84, 84, 'S. Silva', NULL, 'Reserved for 19:30'),
  ('T-04', 'round', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'occupied', 675, 88, 84, 84, 'K. Perera', datetime('now', '-19 minutes'), NULL),
  ('T-05', 'round', 6, (SELECT id FROM zones WHERE key = 'main_dining'), 'available', 105, 248, 84, 84, NULL, NULL, 'Large round'),
  ('T-06', 'round', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'available', 295, 248, 84, 84, NULL, NULL, NULL),
  ('T-07', 'square', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'cleaning', 485, 248, 84, 84, 'N. Fernando', datetime('now', '-6 minutes'), 'Guest just left'),
  ('T-08', 'square', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'occupied', 675, 248, 84, 84, 'S. Silva', datetime('now', '-41 minutes'), NULL),
  ('T-09', 'square', 2, (SELECT id FROM zones WHERE key = 'main_dining'), 'available', 105, 408, 84, 84, NULL, NULL, NULL),
  ('T-10', 'square', 4, (SELECT id FROM zones WHERE key = 'main_dining'), 'reserved', 295, 408, 84, 84, 'K. Perera', NULL, 'Anniversary booking'),
  ('T-11', 'rectangle', 6, (SELECT id FROM zones WHERE key = 'main_dining'), 'occupied', 485, 408, 118, 72, 'N. Fernando', datetime('now', '-34 minutes'), NULL),
  ('T-12', 'rectangle', 8, (SELECT id FROM zones WHERE key = 'main_dining'), 'available', 675, 408, 118, 72, NULL, NULL, 'Can be merged'),
  ('T-13', 'round', 4, (SELECT id FROM zones WHERE key = 'terrace'), 'available', 120, 130, 84, 84, NULL, NULL, NULL),
  ('T-14', 'round', 4, (SELECT id FROM zones WHERE key = 'terrace'), 'occupied', 320, 130, 84, 84, 'S. Silva', datetime('now', '-22 minutes'), NULL),
  ('T-15', 'square', 4, (SELECT id FROM zones WHERE key = 'terrace'), 'available', 520, 130, 84, 84, NULL, NULL, NULL),
  ('T-16', 'square', 2, (SELECT id FROM zones WHERE key = 'terrace'), 'reserved', 720, 130, 84, 84, 'K. Perera', NULL, 'Reserved for 20:00'),
  ('T-17', 'rectangle', 6, (SELECT id FROM zones WHERE key = 'terrace'), 'occupied', 420, 340, 118, 72, 'N. Fernando', datetime('now', '-14 minutes'), NULL),
  ('T-18', 'round', 4, (SELECT id FROM zones WHERE key = 'outdoor'), 'available', 150, 150, 84, 84, NULL, NULL, NULL),
  ('T-19', 'round', 4, (SELECT id FROM zones WHERE key = 'outdoor'), 'occupied', 360, 150, 84, 84, 'S. Silva', datetime('now', '-31 minutes'), NULL),
  ('T-20', 'square', 4, (SELECT id FROM zones WHERE key = 'outdoor'), 'available', 570, 150, 84, 84, NULL, NULL, NULL),
  ('T-21', 'rectangle', 6, (SELECT id FROM zones WHERE key = 'outdoor'), 'occupied', 360, 360, 118, 72, 'K. Perera', datetime('now', '-48 minutes'), NULL),
  ('T-22', 'round', 2, (SELECT id FROM zones WHERE key = 'vip_lounge'), 'available', 180, 150, 84, 84, NULL, NULL, 'Private lounge'),
  ('T-23', 'square', 4, (SELECT id FROM zones WHERE key = 'vip_lounge'), 'occupied', 420, 150, 84, 84, 'N. Fernando', datetime('now', '-17 minutes'), NULL),
  ('T-24', 'rectangle', 8, (SELECT id FROM zones WHERE key = 'vip_lounge'), 'available', 300, 360, 118, 72, NULL, NULL, 'Can be merged');

INSERT OR IGNORE INTO reservations (customer_id, table_id, reservation_at, guests, status, payment_status, notes) VALUES
  ((SELECT id FROM customers WHERE name = 'Kavindi Fernando'), (SELECT id FROM dining_tables WHERE number = 'T-03'), datetime('now', '+45 minutes'), 2, 'upcoming', 'pending', 'Window table preferred'),
  ((SELECT id FROM customers WHERE name = 'Sunil Jayawardena'), (SELECT id FROM dining_tables WHERE number = 'T-10'), datetime('now', '+90 minutes'), 4, 'upcoming', 'pending', 'Birthday cake at 20:15'),
  ((SELECT id FROM customers WHERE name = 'Priya Wickramasinghe'), (SELECT id FROM dining_tables WHERE number = 'T-16'), datetime('now', '+120 minutes'), 2, 'upcoming', 'paid', 'Advance paid'),
  ((SELECT id FROM customers WHERE name = 'Nimal Perera'), (SELECT id FROM dining_tables WHERE number = 'T-01'), datetime('now', '-26 minutes'), 4, 'seated', 'pending', 'On dine'),
  ((SELECT id FROM customers WHERE name = 'Ruwan Silva'), (SELECT id FROM dining_tables WHERE number = 'T-04'), datetime('now', '-19 minutes'), 4, 'seated', 'pending', 'On dine'),
  ((SELECT id FROM customers WHERE name = 'Anushka Lee'), (SELECT id FROM dining_tables WHERE number = 'T-08'), datetime('now', '-41 minutes'), 4, 'seated', 'pending', 'On dine'),
  ((SELECT id FROM customers WHERE name = 'Dhammika Pathirana'), (SELECT id FROM dining_tables WHERE number = 'T-19'), datetime('now', '-31 minutes'), 4, 'seated', 'pending', 'On dine'),
  ((SELECT id FROM customers WHERE name = 'Thisara Kumara'), (SELECT id FROM dining_tables WHERE number = 'T-23'), datetime('now', '-17 minutes'), 4, 'seated', 'pending', 'VIP guest');

UPDATE dining_tables
   SET active_reservation_id = (SELECT id FROM reservations WHERE table_id = dining_tables.id AND status = 'seated' ORDER BY id DESC LIMIT 1)
 WHERE status = 'occupied';

UPDATE dining_tables
   SET active_reservation_id = (SELECT id FROM reservations WHERE table_id = dining_tables.id AND status = 'upcoming' ORDER BY id DESC LIMIT 1)
 WHERE status = 'reserved';

INSERT OR IGNORE INTO table_orders (order_no, table_id, customer_id, reservation_id, order_type, status, payment_status, payment_method, cashier_name, service_charge, tax_amount, note, created_at) VALUES
  ('LS-T101', (SELECT id FROM dining_tables WHERE number = 'T-01'), (SELECT id FROM customers WHERE name = 'Nimal Perera'), (SELECT id FROM reservations WHERE table_id = (SELECT id FROM dining_tables WHERE number = 'T-01') AND status = 'seated'), 'dine_in', 'new', 'unpaid', NULL, 'K. Perera', 0, 0, 'Guest waiting for first course', datetime('now', '-26 minutes')),
  ('LS-T102', (SELECT id FROM dining_tables WHERE number = 'T-04'), (SELECT id FROM customers WHERE name = 'Ruwan Silva'), (SELECT id FROM reservations WHERE table_id = (SELECT id FROM dining_tables WHERE number = 'T-04') AND status = 'seated'), 'dine_in', 'preparing', 'unpaid', NULL, 'K. Perera', 0, 0, NULL, datetime('now', '-19 minutes')),
  ('LS-T103', (SELECT id FROM dining_tables WHERE number = 'T-08'), (SELECT id FROM customers WHERE name = 'Anushka Lee'), (SELECT id FROM reservations WHERE table_id = (SELECT id FROM dining_tables WHERE number = 'T-08') AND status = 'seated'), 'dine_in', 'ready', 'unpaid', NULL, 'S. Silva', 0, 0, 'Ready for service', datetime('now', '-41 minutes')),
  ('LS-T104', (SELECT id FROM dining_tables WHERE number = 'T-11'), (SELECT id FROM customers WHERE name = 'Sunil Jayawardena'), NULL, 'dine_in', 'new', 'unpaid', NULL, 'N. Fernando', 0, 0, NULL, datetime('now', '-34 minutes')),
  ('LS-T105', (SELECT id FROM dining_tables WHERE number = 'T-14'), (SELECT id FROM customers WHERE name = 'Priya Wickramasinghe'), NULL, 'dine_in', 'preparing', 'unpaid', NULL, 'S. Silva', 0, 0, NULL, datetime('now', '-22 minutes')),
  ('LS-T106', (SELECT id FROM dining_tables WHERE number = 'T-17'), (SELECT id FROM customers WHERE name = 'Dhammika Pathirana'), NULL, 'dine_in', 'ready', 'unpaid', NULL, 'N. Fernando', 0, 0, NULL, datetime('now', '-14 minutes')),
  ('LS-T107', (SELECT id FROM dining_tables WHERE number = 'T-19'), (SELECT id FROM customers WHERE name = 'Dhammika Pathirana'), (SELECT id FROM reservations WHERE table_id = (SELECT id FROM dining_tables WHERE number = 'T-19') AND status = 'seated'), 'dine_in', 'new', 'unpaid', NULL, 'S. Silva', 0, 0, NULL, datetime('now', '-31 minutes')),
  ('LS-T108', (SELECT id FROM dining_tables WHERE number = 'T-21'), (SELECT id FROM customers WHERE name = 'Walk-in Guest'), NULL, 'dine_in', 'preparing', 'unpaid', NULL, 'K. Perera', 0, 0, NULL, datetime('now', '-48 minutes')),
  ('LS-T109', (SELECT id FROM dining_tables WHERE number = 'T-23'), (SELECT id FROM customers WHERE name = 'Thisara Kumara'), (SELECT id FROM reservations WHERE table_id = (SELECT id FROM dining_tables WHERE number = 'T-23') AND status = 'seated'), 'dine_in', 'ready', 'unpaid', NULL, 'N. Fernando', 0, 0, 'VIP service', datetime('now', '-17 minutes')),
  ('LS-T110', (SELECT id FROM dining_tables WHERE number = 'T-07'), (SELECT id FROM customers WHERE name = 'Ruwan Silva'), NULL, 'dine_in', 'completed', 'paid', 'Card', 'S. Silva', 0, 0, 'Paid and awaiting cleaning', datetime('now', '-65 minutes')),
  ('LS-T111', (SELECT id FROM dining_tables WHERE number = 'T-02'), (SELECT id FROM customers WHERE name = 'Sanduni Jayasuriya'), NULL, 'dine_in', 'completed', 'paid', 'LankaQR', 'K. Perera', 0, 0, NULL, datetime('now', '-145 minutes')),
  ('LS-T112', (SELECT id FROM dining_tables WHERE number = 'T-05'), (SELECT id FROM customers WHERE name = 'Anushka Lee'), NULL, 'dine_in', 'cancelled', 'unpaid', NULL, 'S. Silva', 0, 0, 'Guest cancelled', datetime('now', '-180 minutes')),
  ('LS-T113', (SELECT id FROM dining_tables WHERE number = 'T-12'), (SELECT id FROM customers WHERE name = 'Nimal Perera'), NULL, 'dine_in', 'completed', 'paid', 'Cash', 'N. Fernando', 0, 0, NULL, datetime('now', '-240 minutes')),
  ('LS-T114', (SELECT id FROM dining_tables WHERE number = 'T-18'), (SELECT id FROM customers WHERE name = 'Priya Wickramasinghe'), NULL, 'dine_in', 'completed', 'paid', 'Card', 'S. Silva', 0, 0, NULL, datetime('now', '-320 minutes')),
  ('LS-T115', (SELECT id FROM dining_tables WHERE number = 'T-22'), (SELECT id FROM customers WHERE name = 'Thisara Kumara'), NULL, 'dine_in', 'refunded', 'refunded', 'Cash', 'K. Perera', 0, 0, 'Item unavailable', datetime('now', '-390 minutes'));

UPDATE table_orders SET completed_at = datetime('now', '-60 minutes') WHERE status IN ('completed', 'cancelled', 'refunded');

INSERT OR IGNORE INTO order_lines (order_id, name, unit_price, quantity, modifier, sort_order) VALUES
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T101'), 'Seafood Cheese Kottu', 2450, 1, 'Extra cheese', 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T101'), 'Ginger Beer', 320, 2, NULL, 2),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T102'), 'Chicken Fried Rice', 1350, 2, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T102'), 'Plain Tea', 180, 2, NULL, 2),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T103'), 'Mutton Dum Biriyani', 3100, 1, 'Extra gravy', 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T103'), 'Fish Roll', 420, 2, NULL, 2),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T104'), 'Devilled Negombo Prawns', 2850, 1, 'Extra chilli', 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T104'), 'Ceylon Spiced Iced Coffee', 850, 3, 'Less sugar', 2),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T105'), 'Seafood Cheese Kottu', 2450, 1, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T106'), 'Chicken Biriyani', 1450, 2, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T107'), 'Steamed Kithul Wattalappam', 680, 2, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T108'), 'Mutton Roll', 380, 3, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T109'), 'Mutton Dum Biriyani', 3100, 2, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T110'), 'Chicken Fried Rice', 1350, 2, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T111'), 'Seafood Cheese Kottu', 2450, 1, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T112'), 'Fish Roll', 420, 2, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T113'), 'Chicken Biriyani', 1450, 3, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T114'), 'Ginger Beer', 320, 4, NULL, 1),
  ((SELECT id FROM table_orders WHERE order_no = 'LS-T115'), 'Devilled Negombo Prawns', 2850, 1, NULL, 1);

INSERT OR IGNORE INTO table_activity (table_id, action, from_status, to_status, detail_json, created_at) VALUES
  ((SELECT id FROM dining_tables WHERE number = 'T-01'), 'status_change', 'available', 'occupied', '{"reference":"LS-T101"}', datetime('now', '-26 minutes')),
  ((SELECT id FROM dining_tables WHERE number = 'T-03'), 'reservation_created', NULL, 'reserved', '{"guest":"Kavindi Fernando"}', datetime('now', '-120 minutes')),
  ((SELECT id FROM dining_tables WHERE number = 'T-07'), 'order_completed', 'occupied', 'cleaning', '{"reference":"LS-T110"}', datetime('now', '-60 minutes')),
  ((SELECT id FROM dining_tables WHERE number = 'T-10'), 'reservation_created', NULL, 'reserved', '{"guest":"Sunil Jayawardena"}', datetime('now', '-150 minutes')),
  ((SELECT id FROM dining_tables WHERE number = 'T-16'), 'reservation_created', NULL, 'reserved', '{"guest":"Priya Wickramasinghe"}', datetime('now', '-180 minutes')),
  ((SELECT id FROM dining_tables WHERE number = 'T-23'), 'status_change', 'available', 'occupied', '{"reference":"LS-T109"}', datetime('now', '-17 minutes'));
