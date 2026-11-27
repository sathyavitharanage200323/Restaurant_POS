-- Demo capability definitions for Step 7 navigation gating.
-- These are seed data only. No schema changes are made here.

INSERT OR IGNORE INTO feature_definitions (key, name, classification, enabled, dependencies_json) VALUES
  ('dashboard', 'Main Dashboard', 'CORE', 1, '["foundation"]'),
  ('pos_billing', 'POS Billing', 'CORE', 1, '["dashboard"]'),
  ('orders', 'Orders', 'OPTIONAL', 1, '["dashboard"]'),
  ('tables', 'Tables & Floor Plan', 'OPTIONAL', 1, '["dashboard"]'),
  ('kitchen_kot', 'Kitchen KOT', 'OPTIONAL', 1, '["dashboard"]'),
  ('menu_management', 'Menu Management', 'OPTIONAL', 1, '["dashboard"]'),
  ('inventory', 'Inventory', 'OPTIONAL', 1, '["dashboard"]'),
  ('suppliers', 'Suppliers', 'OPTIONAL', 1, '["inventory"]'),
  ('customers', 'Customers', 'OPTIONAL', 1, '["dashboard"]'),
  ('cash_management', 'Cash Management', 'OPTIONAL', 1, '["dashboard"]'),
  ('day_end_closing', 'Day-End Closing', 'OPTIONAL', 1, '["cash_management"]'),
  ('reports_analytics', 'Reports & Analytics', 'OPTIONAL', 1, '["dashboard"]');

INSERT OR IGNORE INTO permissions (key, description) VALUES
  ('dashboard.view', 'View the main dashboard'),
  ('pos.access', 'Use POS Billing'),
  ('orders.view', 'View orders'),
  ('tables.view', 'View tables and floor plan'),
  ('kitchen.view', 'View kitchen tickets'),
  ('menu.view', 'View menu management'),
  ('inventory.view', 'View inventory'),
  ('suppliers.view', 'View suppliers'),
  ('customers.view', 'View customers'),
  ('cash.view', 'View cash management'),
  ('reports.view', 'View reports and analytics');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN (
  'dashboard.view', 'pos.access', 'orders.view', 'tables.view', 'kitchen.view',
  'menu.view', 'inventory.view', 'suppliers.view', 'customers.view',
  'cash.view', 'reports.view'
)
WHERE r.key IN ('owner', 'system_admin');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN (
  'dashboard.view', 'pos.access', 'orders.view', 'tables.view', 'kitchen.view',
  'menu.view', 'inventory.view', 'customers.view', 'cash.view', 'reports.view'
)
WHERE r.key = 'branch_manager';

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('dashboard.view', 'pos.access', 'orders.view', 'customers.view')
WHERE r.key = 'cashier';

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('dashboard.view', 'orders.view', 'tables.view')
WHERE r.key IN ('captain', 'waiter', 'delivery_rider');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('dashboard.view', 'kitchen.view')
WHERE r.key IN ('kitchen_staff', 'bartender');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('dashboard.view', 'inventory.view', 'suppliers.view')
WHERE r.key = 'storekeeper';

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('dashboard.view', 'cash.view', 'reports.view')
WHERE r.key = 'accountant';
