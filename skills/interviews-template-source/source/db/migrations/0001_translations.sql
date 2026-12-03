-- Machine translations of free-text fields for the App's 中文 / English switch.
-- Shape: {"hash": "<source text hash>", "at": "<iso>", "zh": {field: text}, "en": {field: text}}
ALTER TABLE interviews ADD COLUMN IF NOT EXISTS translations JSONB;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS translations JSONB;
ALTER TABLE rubric_versions ADD COLUMN IF NOT EXISTS translations JSONB;
