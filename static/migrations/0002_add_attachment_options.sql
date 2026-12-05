-- Consent forms the operator can attach on a first booking (JSON array of names).
ALTER TABLE templates ADD COLUMN attachment_options TEXT NOT NULL DEFAULT '[]';
