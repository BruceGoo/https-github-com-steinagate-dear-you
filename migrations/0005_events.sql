-- The site's event record (owner-accounts.md, Events): the contract's shape, which Shipsite's copy reads.
-- Each row is one event the page reported through lib/shipsite-events at the moment it happened.
-- A database made after this ran (backend/events.mjs ensureTable) gets the same shape from the Worker, which
-- also adds a column an older table lacks, so its rows stay.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  occurred_at TEXT,
  sid TEXT
);
CREATE INDEX IF NOT EXISTS shipsite_events_occurred ON shipsite_events (occurred_at);
