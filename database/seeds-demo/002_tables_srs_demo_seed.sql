-- DEMO DATA — never applied to a packaged install.
-- A small starter layout for the SRS areas so every area tab has data.

INSERT OR IGNORE INTO zones (key, name, description, sort_order) VALUES
  ('indoor', 'Indoor', 'Indoor dining area', 0),
  ('ac_section', 'AC Section', 'Air-conditioned dining area', 5),
  ('rooftop', 'Rooftop', 'Rooftop seating', 6);

INSERT OR IGNORE INTO dining_tables (number, shape, seats, zone_id, status, x, y, width, height, notes) VALUES
  ('T-25', 'round', 4, (SELECT id FROM zones WHERE key = 'indoor'), 'available', 140, 140, 84, 84, 'Indoor starter table'),
  ('T-26', 'square', 4, (SELECT id FROM zones WHERE key = 'indoor'), 'available', 360, 140, 84, 84, NULL),
  ('T-27', 'round', 2, (SELECT id FROM zones WHERE key = 'ac_section'), 'available', 160, 180, 84, 84, 'AC starter table'),
  ('T-28', 'rectangle', 6, (SELECT id FROM zones WHERE key = 'ac_section'), 'available', 400, 180, 118, 72, NULL),
  ('T-29', 'square', 4, (SELECT id FROM zones WHERE key = 'rooftop'), 'available', 200, 200, 84, 84, 'Rooftop starter table'),
  ('T-30', 'rectangle', 8, (SELECT id FROM zones WHERE key = 'rooftop'), 'available', 460, 200, 118, 72, 'Rooftop group table');
