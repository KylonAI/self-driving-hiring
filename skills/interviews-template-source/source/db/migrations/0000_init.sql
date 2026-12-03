-- Interviews App: candidates, interviews and versioned scoring rubrics.
-- Starts empty. Interviewer scores sit beside the AI's and are never overwritten by it.

CREATE TABLE IF NOT EXISTS candidates (
  id TEXT PRIMARY KEY DEFAULT (gen_random_uuid())::text,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT,
  source TEXT,
  location TEXT,
  education TEXT,
  background TEXT,
  stage TEXT DEFAULT 'new',
  owner TEXT,
  resume_url TEXT,
  hiring_thread_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS interviews (
  id TEXT PRIMARY KEY DEFAULT (gen_random_uuid())::text,
  title TEXT NOT NULL,
  candidate_id TEXT REFERENCES candidates(id) ON DELETE SET NULL,
  interviewer TEXT,
  round TEXT DEFAULT 'r1',
  status TEXT DEFAULT 'scheduled',
  start_at TIMESTAMPTZ,
  end_at TIMESTAMPTZ,
  meet_url TEXT,
  calendar_url TEXT,
  booking_uid TEXT,
  prep_notes TEXT,
  meeting_summary TEXT,
  summary_source_url TEXT,
  -- interviewer scores (1-5)
  score_role_fit NUMERIC,
  score_ai_fluency NUMERIC,
  score_communication NUMERIC,
  score_ownership NUMERIC,
  overall_score NUMERIC,
  recommendation TEXT,
  review_notes TEXT,
  -- agent first-pass review, written against rubric_version
  ai_review TEXT,
  ai_score NUMERIC,
  ai_score_original NUMERIC,
  ai_role_fit NUMERIC,
  ai_ai_fluency NUMERIC,
  ai_communication NUMERIC,
  ai_ownership NUMERIC,
  rubric_version TEXT,
  -- calibration when interviewer and AI disagree
  calibration_status TEXT,
  calibration_cause TEXT,
  calibration_note TEXT,
  calibration_thread_url TEXT,
  calibration_used_in TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS interviews_booking_uid ON interviews (booking_uid) WHERE booking_uid IS NOT NULL;

CREATE TABLE IF NOT EXISTS rubric_versions (
  id TEXT PRIMARY KEY DEFAULT (gen_random_uuid())::text,
  version TEXT NOT NULL,
  status TEXT DEFAULT 'draft',
  rubric TEXT,
  change_reason TEXT,
  calibrations_used TEXT,
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  agreement TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
