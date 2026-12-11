-- Tables & Floor Plan — SRS-LSRMS-001 seed additions.
-- Productive data only: the service permissions used by the new backend
-- guards and the optional feature flags for timers and minimum charge.
-- The SRS starter areas and tables live in database/seeds-demo/.

INSERT OR IGNORE INTO permissions (key, description) VALUES
  ('tables.operate', 'Open orders, update table status and run table service'),
  ('tables.assign_waiter', 'Assign or reassign a waiter to a table'),
  ('tables.modify_others', 'Modify tables assigned to another waiter');

-- Service operations are available to the staff who work the floor.
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key = 'tables.operate'
WHERE r.key IN ('owner', 'system_admin', 'branch_manager', 'captain', 'waiter');

-- Waiter reassignment and manager overrides stay with supervisors.
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r
JOIN permissions p ON p.key IN ('tables.assign_waiter', 'tables.modify_others')
WHERE r.key IN ('owner', 'system_admin', 'branch_manager', 'captain');

INSERT OR IGNORE INTO feature_definitions (key, name, classification, enabled, dependencies_json) VALUES
  ('table_timers', 'Seat and Last-Order Timers', 'OPTIONAL', 0, '["tables"]'),
  ('table_min_charge', 'Table and Area Minimum Charges', 'OPTIONAL', 0, '["tables"]');
