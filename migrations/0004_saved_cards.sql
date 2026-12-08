-- Saved cards: the text after the # in a card link, kept until the visitor deletes it.
CREATE TABLE IF NOT EXISTS saved_cards (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  link_payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS saved_cards_account ON saved_cards (account_id);
