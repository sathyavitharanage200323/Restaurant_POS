-- Reference schema snapshot for the initial test table.
-- The executable version lives in database/migrations/.

CREATE TABLE IF NOT EXISTS db_test (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
