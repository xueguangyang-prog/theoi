PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS business_partners (
  id TEXT PRIMARY KEY,
  partner_code TEXT NOT NULL UNIQUE,
  partner_type TEXT NOT NULL CHECK (partner_type IN ('company', 'individual')),
  legal_name TEXT NOT NULL,
  trading_name TEXT,
  display_name TEXT NOT NULL,
  search_keywords TEXT,
  business_status TEXT NOT NULL DEFAULT 'active'
    CHECK (business_status IN ('active', 'inactive', 'blocked')),
  industry TEXT,
  website TEXT,
  country_of_registration TEXT,
  registration_number TEXT,
  duns_number TEXT,
  lei TEXT,
  default_currency TEXT NOT NULL DEFAULT 'USD',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS partner_roles (
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('customer', 'supplier', 'agent', 'distributor', 'other')),
  created_at TEXT NOT NULL,
  PRIMARY KEY (partner_id, role)
);

CREATE TABLE IF NOT EXISTS partner_people (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  middle_name TEXT,
  last_name TEXT NOT NULL,
  salutation TEXT,
  job_title TEXT,
  department TEXT,
  responsibility TEXT,
  preferred_language TEXT,
  preferred_contact_method TEXT
    CHECK (preferred_contact_method IN ('email', 'phone', 'whatsapp')),
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
  contact_status TEXT NOT NULL DEFAULT 'active'
    CHECK (contact_status IN ('active', 'inactive')),
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS partner_communications (
  id TEXT PRIMARY KEY,
  partner_id TEXT REFERENCES business_partners(id) ON DELETE CASCADE,
  person_id TEXT REFERENCES partner_people(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('email', 'phone', 'mobile', 'whatsapp')),
  value TEXT NOT NULL,
  label TEXT,
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
  created_at TEXT NOT NULL,
  CHECK (partner_id IS NOT NULL OR person_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS partner_addresses (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  address_name TEXT,
  country_code TEXT NOT NULL,
  state_province TEXT,
  city TEXT,
  district TEXT,
  street_address TEXT NOT NULL,
  address_line_2 TEXT,
  postal_code TEXT,
  contact_person TEXT,
  phone TEXT,
  is_default_billing INTEGER NOT NULL DEFAULT 0 CHECK (is_default_billing IN (0, 1)),
  is_default_shipping INTEGER NOT NULL DEFAULT 0 CHECK (is_default_shipping IN (0, 1)),
  valid_from TEXT,
  valid_to TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS partner_address_purposes (
  address_id TEXT NOT NULL REFERENCES partner_addresses(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('registered', 'office', 'billing', 'shipping', 'warehouse', 'other')),
  PRIMARY KEY (address_id, purpose)
);

CREATE TABLE IF NOT EXISTS partner_tax_ids (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  tax_id_type TEXT NOT NULL CHECK (tax_id_type IN ('tax', 'vat', 'registration', 'other')),
  country_code TEXT,
  identifier TEXT NOT NULL,
  is_primary INTEGER NOT NULL DEFAULT 0 CHECK (is_primary IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS partner_bank_accounts (
  id TEXT PRIMARY KEY,
  partner_id TEXT NOT NULL REFERENCES business_partners(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  bank_country TEXT NOT NULL,
  account_holder TEXT NOT NULL,
  account_number_encrypted TEXT,
  iban_encrypted TEXT,
  swift_bic TEXT,
  bank_address TEXT,
  currency_code TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customer_profiles (
  partner_id TEXT PRIMARY KEY REFERENCES business_partners(id) ON DELETE CASCADE,
  customer_category TEXT,
  customer_segment TEXT,
  market_region TEXT,
  sales_channel TEXT,
  payment_terms TEXT,
  credit_limit_minor INTEGER,
  incoterms_code TEXT,
  incoterms_location TEXT,
  preferred_shipping_method TEXT,
  customer_since TEXT,
  lead_source TEXT
);

CREATE TABLE IF NOT EXISTS supplier_profiles (
  partner_id TEXT PRIMARY KEY REFERENCES business_partners(id) ON DELETE CASCADE,
  supplier_category TEXT,
  supplier_reference TEXT,
  payment_terms TEXT,
  incoterms_code TEXT,
  incoterms_location TEXT,
  lead_time_days INTEGER,
  minimum_order_quantity TEXT,
  quality_certifications TEXT,
  supplier_status TEXT NOT NULL DEFAULT 'active'
    CHECK (supplier_status IN ('active', 'inactive', 'blocked'))
);

CREATE INDEX IF NOT EXISTS idx_business_partners_name
  ON business_partners(display_name);
CREATE INDEX IF NOT EXISTS idx_business_partners_status
  ON business_partners(business_status);
CREATE INDEX IF NOT EXISTS idx_partner_people_partner
  ON partner_people(partner_id);
CREATE INDEX IF NOT EXISTS idx_partner_addresses_partner
  ON partner_addresses(partner_id);
CREATE INDEX IF NOT EXISTS idx_partner_tax_ids_identifier
  ON partner_tax_ids(identifier);
