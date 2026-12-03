-- Product catalog seed (Step 5: menu management).
-- Adds menu.manage permission, role grants, and seeds categories + products.

INSERT OR IGNORE INTO feature_definitions (key, name, classification, enabled, dependencies_json) VALUES
  ('menu_management', 'Menu Management', 'OPTIONAL', 1, '["dashboard"]');

INSERT OR IGNORE INTO permissions (key, description) VALUES
  ('menu.view', 'View menu management'),
  ('menu.manage', 'Create, edit and manage products and categories');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('menu.view', 'menu.manage')
WHERE r.key IN ('owner', 'system_admin');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('menu.view', 'menu.manage')
WHERE r.key = 'branch_manager';

-- Categories already seeded in 005_products_module.sql; kept here for seed ordering.
-- Products already seeded in 005_products_module.sql; kept here for seed ordering.