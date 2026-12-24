CREATE TABLE IF NOT EXISTS research_cloud (user_id TEXT PRIMARY KEY NOT NULL, revision INTEGER NOT NULL DEFAULT 1, payload TEXT NOT NULL, updated_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS research_digest (id TEXT PRIMARY KEY NOT NULL, payload TEXT NOT NULL, updated_at INTEGER NOT NULL);
