-- Tables: reservation check-in timestamp (safe additive column).
-- "Checked-in" is represented as status='upcoming' + checked_in_at set,
-- which avoids rebuilding the reservations table and its foreign keys.
ALTER TABLE reservations ADD COLUMN checked_in_at TEXT;
CREATE INDEX IF NOT EXISTS idx_reservations_checked_in ON reservations(checked_in_at);
