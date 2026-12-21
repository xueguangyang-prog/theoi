ALTER TABLE partner_bank_accounts ADD COLUMN account_number_last4 TEXT;
ALTER TABLE partner_bank_accounts ADD COLUMN iban_last4 TEXT;

CREATE TABLE IF NOT EXISTS partner_documents (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  object_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  file_size INTEGER NOT NULL CHECK (file_size > 0 AND file_size <= 10485760),
  category TEXT NOT NULL DEFAULT 'other',
  description TEXT,
  uploaded_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_partner_documents_partner
  ON partner_documents(partner_id, uploaded_at DESC);
