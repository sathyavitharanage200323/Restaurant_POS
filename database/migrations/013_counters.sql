-- Monotonic counters for document numbers (receipts, table orders).
-- A counter row is incremented inside the same transaction that writes the
-- document, so two tills can never mint the same number and a failed sale
-- does not consume one.

CREATE TABLE IF NOT EXISTS counters (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
