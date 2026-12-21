CREATE TABLE IF NOT EXISTS partner_org_data (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  scope_type TEXT NOT NULL CHECK (scope_type IN ('company_code','sales_area','purchasing_org')),
  scope_key TEXT NOT NULL,
  data_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(partner_id, scope_type, scope_key)
);
CREATE INDEX IF NOT EXISTS idx_partner_org_data_partner ON partner_org_data(partner_id, scope_type);

CREATE TABLE IF NOT EXISTS partner_relationships (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  related_partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('sold_to','ship_to','bill_to','payer','contact_person','parent','subsidiary','other')),
  valid_from TEXT,
  valid_to TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (partner_id <> related_partner_id),
  UNIQUE(partner_id, related_partner_id, relationship_type)
);
CREATE INDEX IF NOT EXISTS idx_partner_relationships_partner ON partner_relationships(partner_id);
CREATE INDEX IF NOT EXISTS idx_partner_relationships_related ON partner_relationships(related_partner_id);