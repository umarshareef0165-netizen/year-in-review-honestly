-- Netlify Database (managed Postgres / Neon). Applied automatically on first
-- production deploy once the database is provisioned in the Netlify dashboard.
CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL,
  year INT NOT NULL DEFAULT 2026,
  headline TEXT,
  story TEXT,
  one_word TEXT,
  stats JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS github_cache (
  username TEXT PRIMARY KEY,
  stats JSONB NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS rate_limits (
  ip TEXT PRIMARY KEY,
  count INT NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
