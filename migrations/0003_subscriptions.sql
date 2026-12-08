-- The plan an account paid for, and when the paid period ends (ISO date and time in renews_at).
CREATE TABLE IF NOT EXISTS subscriptions (
  account_id TEXT PRIMARY KEY,
  plan TEXT NOT NULL,
  period TEXT NOT NULL,
  renews_at TEXT NOT NULL,
  pack_credits INTEGER NOT NULL DEFAULT 0,
  customer_id TEXT,
  subscription_id TEXT
);
