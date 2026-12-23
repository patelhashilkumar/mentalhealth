CREATE TABLE IF NOT EXISTS circles (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  -- Goes up with every save, so two people answering at once cannot overwrite each other.
  version INTEGER NOT NULL DEFAULT 1,
  -- When this group next needs looking at. Null means never.
  wake INTEGER
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS circles_wake ON circles (wake) WHERE wake IS NOT NULL;

CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL) WITHOUT ROWID;
