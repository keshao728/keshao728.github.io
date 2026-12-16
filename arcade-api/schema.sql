CREATE TABLE IF NOT EXISTS players (
  game INTEGER NOT NULL CHECK(game IN (0,1)),
  visitor TEXT NOT NULL,
  name TEXT,
  points INTEGER,
  PRIMARY KEY(game, visitor)
);
-- Negative times allow a single descending index for both games.
CREATE INDEX IF NOT EXISTS ranks ON players(game, points DESC) WHERE points IS NOT NULL;
CREATE TABLE IF NOT EXISTS totals (game INTEGER PRIMARY KEY, players INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO totals(game) VALUES (0),(1);
CREATE TRIGGER IF NOT EXISTS count_new_player AFTER INSERT ON players
BEGIN
  UPDATE totals SET players = players + 1 WHERE game = NEW.game;
END;
