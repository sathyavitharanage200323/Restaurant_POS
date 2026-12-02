-- Tables & Floor Plan — SRS-LSRMS-001 seed additions.
-- Adds the areas named by the SRS, the service permissions used by the new
-- backend guards, and the optional feature flags for timers and minimum charge.

INSERT OR IGNORE INTO zones (key, name, description, sort_order) VALUES
  ('indoor', 'Indoor', 'Indoor dining area', 0),
  ('ac_section', 'AC Section', 'Air-conditioned dining area', 5),
  ('rooftop', 'Rooftop', 'Rooftop seating', 6);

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

-- A small starter layout for the newly added areas so every area tab has data.
INSERT OR IGNORE INTO dining_tables (number, shape, seats, zone_id, status, x, y, width, height, notes) VALUES
  ('T-25', 'round', 4, (SELECT id FROM zones WHERE key = 'indoor'), 'available', 140, 140, 84, 84, 'Indoor starter table'),
  ('T-26', 'square', 4, (SELECT id FROM zones WHERE key = 'indoor'), 'available', 360, 140, 84, 84, NULL),
  ('T-27', 'round', 2, (SELECT id FROM zones WHERE key = 'ac_section'), 'available', 160, 180, 84, 84, 'AC starter table'),
  ('T-28', 'rectangle', 6, (SELECT id FROM zones WHERE key = 'ac_section'), 'available', 400, 180, 118, 72, NULL),
  ('T-29', 'square', 4, (SELECT id FROM zones WHERE key = 'rooftop'), 'available', 200, 200, 84, 84, 'Rooftop starter table'),
  ('T-30', 'rectangle', 8, (SELECT id FROM zones WHERE key = 'rooftop'), 'available', 460, 200, 118, 72, 'Rooftop group table');
