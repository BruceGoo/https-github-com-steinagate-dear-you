-- The site's event record (owner-accounts.md, Events): the contract's shape, which Shipsite's copy reads.
-- Each row is one event the page reported through lib/shipsite-events at the moment it happened.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  occurred_at TEXT,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS shipsite_events_occurred ON shipsite_events (occurred_at);
