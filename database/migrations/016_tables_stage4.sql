-- Stage 4 (additive): zone archive + reservation preferred area / special requests.
ALTER TABLE zones ADD COLUMN is_archived INTEGER NOT NULL DEFAULT 0;
ALTER TABLE reservations ADD COLUMN preferred_zone_id INTEGER REFERENCES zones(id) ON DELETE SET NULL;
ALTER TABLE reservations ADD COLUMN special_requests TEXT;
CREATE INDEX IF NOT EXISTS idx_zones_archived ON zones(is_archived);
