-- One row per candidate voice screen.
CREATE TABLE IF NOT EXISTS screens (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  candidate_id TEXT,
  candidate_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) NOT NULL DEFAULT 'started'
    CHECK (status IN ('started', 'in_call', 'scoring', 'done', 'failed', 'reset')),
  vapi_call_id TEXT,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  ended_reason TEXT,
  score_english INTEGER,
  score_clarity INTEGER,
  score_responsiveness INTEGER,
  score_technical INTEGER,
  score_overall INTEGER,
  recommendation VARCHAR(20) CHECK (recommendation IS NULL OR recommendation IN ('strong', 'possible', 'weak')),
  summary TEXT,
  strengths JSONB,
  concerns JSONB,
  integrity_notes TEXT,
  transcript TEXT,
  recording_url TEXT,
  recording_file_id TEXT,
  hiring_message_id TEXT,
  is_test BOOLEAN NOT NULL DEFAULT false,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS screens_email_idx ON screens (email);
CREATE UNIQUE INDEX IF NOT EXISTS screens_call_idx ON screens (vapi_call_id) WHERE vapi_call_id IS NOT NULL;

-- Email sign-in codes (only a hash of the code is stored).
CREATE TABLE IF NOT EXISTS login_codes (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_codes_email_idx ON login_codes (email, created_at DESC);

-- Signed-in candidates (token hash only).
CREATE TABLE IF NOT EXISTS login_sessions (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  candidate_id TEXT,
  candidate_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  hiring_thread_url TEXT,
  is_test BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
