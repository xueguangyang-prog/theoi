interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

interface D1Database {
  prepare(query: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown[]>;
}

export interface Env {
  DB?: D1Database;
}

type PartnerType = "company" | "individual";
type PartnerStatus = "active" | "inactive" | "blocked";
type PartnerRole = "customer" | "supplier" | "agent" | "distributor" | "other";

interface PartnerInput {
  partnerType: PartnerType;
  legalName: string;
  tradingName?: string;
  displayName?: string;
  businessStatus?: PartnerStatus;
  roles: PartnerRole[];
  industry?: string;
  website?: string;
  countryOfRegistration?: string;
  registrationNumber?: string;
  defaultCurrency?: string;
  preferredLanguage?: string;
  email?: string;
  phone?: string;
}

const json = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" }
  });

const text = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

function validatePartner(input: PartnerInput): string | null {
  if (!["company", "individual"].includes(input.partnerType)) {
    return "Partner type must be company or individual.";
  }
  if (!text(input.legalName)) return "Legal name is required.";
  if (!Array.isArray(input.roles) || input.roles.length === 0) {
    return "At least one business role is required.";
  }
  const allowed = ["customer", "supplier", "agent", "distributor", "other"];
  if (input.roles.some((role) => !allowed.includes(role))) {
    return "One or more business roles are invalid.";
  }
  if (input.website && !/^https?:\/\//i.test(input.website)) {
    return "Website must start with http:// or https://.";
  }
  return null;
}

function mapPartner(row: Record<string, unknown>) {
  return {
    id: row.id,
    partnerCode: row.partner_code,
    partnerType: row.partner_type,
    legalName: row.legal_name,
    tradingName: row.trading_name,
    displayName: row.display_name,
    businessStatus: row.business_status,
    industry: row.industry,
    website: row.website,
    countryOfRegistration: row.country_of_registration,
    registrationNumber: row.registration_number,
    defaultCurrency: row.default_currency,
    preferredLanguage: row.preferred_language,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    roles: row.roles ? String(row.roles).split(",") : [],
    email: row.email ?? null,
    phone: row.phone ?? null
  };
}

async function listPartners(db: D1Database, url: URL) {
  const query = text(url.searchParams.get("q"));
  const role = text(url.searchParams.get("role"));
  const status = text(url.searchParams.get("status"));
  const clauses: string[] = [];
  const values: string[] = [];

  if (query) {
    clauses.push("(bp.partner_code LIKE ? OR bp.display_name LIKE ? OR bp.legal_name LIKE ? OR bp.trading_name LIKE ?)");
    const pattern = `%${query}%`;
    values.push(pattern, pattern, pattern, pattern);
  }
  if (status) {
    clauses.push("bp.business_status = ?");
    values.push(status);
  }
  if (role) {
    clauses.push("EXISTS (SELECT 1 FROM partner_roles pr WHERE pr.partner_id = bp.id AND pr.role = ?)");
    values.push(role);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = await db.prepare(`
    SELECT bp.*,
      (SELECT GROUP_CONCAT(role, ',') FROM partner_roles WHERE partner_id = bp.id) AS roles,
      (SELECT value FROM partner_communications pc WHERE pc.partner_id = bp.id AND pc.channel = 'email' ORDER BY is_primary DESC LIMIT 1) AS email,
      (SELECT value FROM partner_communications pc WHERE pc.partner_id = bp.id AND pc.channel IN ('phone','mobile') ORDER BY is_primary DESC LIMIT 1) AS phone
    FROM business_partners bp
    ${where}
    ORDER BY bp.updated_at DESC
    LIMIT 250
  `).bind(...values).all();

  return json({ items: (rows.results ?? []).map((row) => mapPartner(row as Record<string, unknown>)) });
}

async function createPartner(db: D1Database, input: PartnerInput) {
  const error = validatePartner(input);
  if (error) return json({ error }, 400);

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const sequence = await db.prepare(
    "SELECT COALESCE(MAX(CAST(SUBSTR(partner_code, 4) AS INTEGER)), 0) + 1 AS next_code FROM business_partners"
  ).first<{ next_code: number }>();
  const partnerCode = `BP-${String(sequence?.next_code ?? 1).padStart(6, "0")}`;
  const displayName = text(input.displayName) || text(input.tradingName) || text(input.legalName);

  const statements = [
    db.prepare(`
      INSERT INTO business_partners (
        id, partner_code, partner_type, legal_name, trading_name, display_name,
        business_status, industry, website, country_of_registration,
        registration_number, default_currency, preferred_language, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id, partnerCode, input.partnerType, text(input.legalName), text(input.tradingName) || null,
      displayName, input.businessStatus ?? "active", text(input.industry) || null,
      text(input.website) || null, text(input.countryOfRegistration) || null,
      text(input.registrationNumber) || null, input.defaultCurrency ?? "USD",
      input.preferredLanguage ?? "en", now, now
    ),
    ...[...new Set(input.roles)].map((role) =>
      db.prepare("INSERT INTO partner_roles (partner_id, role, created_at) VALUES (?, ?, ?)")
        .bind(id, role, now)
    )
  ];

  if (text(input.email)) {
    statements.push(db.prepare(
      "INSERT INTO partner_communications (id, partner_id, channel, value, is_primary, created_at) VALUES (?, ?, 'email', ?, 1, ?)"
    ).bind(crypto.randomUUID(), id, text(input.email), now));
  }
  if (text(input.phone)) {
    statements.push(db.prepare(
      "INSERT INTO partner_communications (id, partner_id, channel, value, is_primary, created_at) VALUES (?, ?, 'phone', ?, 1, ?)"
    ).bind(crypto.randomUUID(), id, text(input.phone), now));
  }

  await db.batch(statements);
  return json({ id, partnerCode }, 201);
}

async function getPartner(db: D1Database, id: string) {
  const row = await db.prepare(`
    SELECT bp.*,
      (SELECT GROUP_CONCAT(role, ',') FROM partner_roles WHERE partner_id = bp.id) AS roles,
      (SELECT value FROM partner_communications pc WHERE pc.partner_id = bp.id AND pc.channel = 'email' ORDER BY is_primary DESC LIMIT 1) AS email,
      (SELECT value FROM partner_communications pc WHERE pc.partner_id = bp.id AND pc.channel IN ('phone','mobile') ORDER BY is_primary DESC LIMIT 1) AS phone
    FROM business_partners bp WHERE bp.id = ?
  `).bind(id).first<Record<string, unknown>>();

  if (!row) return json({ error: "Business partner not found." }, 404);
  const [people, addresses, taxIds] = await Promise.all([
    db.prepare("SELECT * FROM partner_people WHERE partner_id = ? ORDER BY is_primary DESC, last_name").bind(id).all(),
    db.prepare("SELECT a.*, GROUP_CONCAT(purpose, ',') AS purposes FROM partner_addresses a LEFT JOIN partner_address_purposes p ON p.address_id = a.id WHERE a.partner_id = ? GROUP BY a.id ORDER BY a.created_at DESC").bind(id).all(),
    db.prepare("SELECT * FROM partner_tax_ids WHERE partner_id = ? ORDER BY is_primary DESC").bind(id).all()
  ]);

  return json({
    item: mapPartner(row),
    people: people.results ?? [],
    addresses: addresses.results ?? [],
    taxIds: taxIds.results ?? []
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return json({ status: "ok", service: "theoi", timestamp: new Date().toISOString() });
    }

    if (!url.pathname.startsWith("/api/contacts")) {
      return json({ error: "Not Found" }, 404);
    }

    if (!env.DB) return json({ error: "Database binding DB is not configured." }, 503);

    try {
      if (url.pathname === "/api/contacts" && request.method === "GET") {
        return await listPartners(env.DB, url);
      }
      if (url.pathname === "/api/contacts" && request.method === "POST") {
        const input = await request.json() as PartnerInput;
        return await createPartner(env.DB, input);
      }
      const match = url.pathname.match(/^\/api\/contacts\/([\w-]+)$/);
      if (match && request.method === "GET") return await getPartner(env.DB, match[1]);
      return json({ error: "Method not allowed." }, 405);
    } catch (error) {
      return json({
        error: "Contacts request failed.",
        detail: error instanceof Error ? error.message : "Unknown error"
      }, 500);
    }
  }
};
