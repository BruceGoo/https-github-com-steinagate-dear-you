-- AI uses per account per calendar month (period = YYYY-MM).
CREATE TABLE IF NOT EXISTS usage_counters (
  account_id TEXT NOT NULL,
  period TEXT NOT NULL,
  ai_cards_used INTEGER NOT NULL DEFAULT 0,
  greetings_used INTEGER NOT NULL DEFAULT 0,
  UNIQUE (account_id, period)
);
