-- Transcript captured live in the candidate's browser (the voice provider account does not store call content).
ALTER TABLE screens ADD COLUMN IF NOT EXISTS client_transcript JSONB;
ALTER TABLE screens ADD COLUMN IF NOT EXISTS client_duration_seconds INTEGER;
