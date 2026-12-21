interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}
interface D1Database {
  prepare(query: string): D1Statement;
  batch(statements: D1Statement[]): Promise<unknown[]>;
}
interface R2BucketLike { put(key:string,value:ArrayBuffer,options?:{httpMetadata?:{contentType?:string}}):Promise<unknown>; get(key:string):Promise<{body:ReadableStream<Uint8Array>|null;httpMetadata?:{contentType?:string}}|null>; delete(key:string):Promise<void> }
export interface Env { DB: D1Database; FILES?: R2BucketLike; APP_PASSWORD: string; SESSION_SECRET: string; BANK_ENCRYPTION_KEY: string }

type Role = "customer" | "supplier" | "agent" | "distributor" | "other";
const roles: Role[] = ["customer", "supplier", "agent", "distributor", "other"];
const json = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...(headers as Record<string, string>) } });
const str = (v: unknown) => typeof v === "string" ? v.trim() : "";
const opt = (v: unknown) => str(v) || null;
const now = () => new Date().toISOString();
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

function b64url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromB64url(value: string) {
  const base = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base + "=".repeat((4 - base.length % 4) % 4));
  return Uint8Array.from(binary, c => c.charCodeAt(0));
}
async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function sessionCookie(secret: string) {
  const payload = b64url(new TextEncoder().encode(JSON.stringify({ exp: Date.now() + 7 * 86400000 })));
  return payload + "." + b64url(await hmac(secret, payload));
}
function secureEqual(left: string, right: string) {
  const a=new TextEncoder().encode(left), b=new TextEncoder().encode(right);
  if(a.length!==b.length)return false;
  let diff=0; for(let i=0;i<a.length;i++)diff|=a[i]^b[i]; return diff===0;
}
async function encryptBankValue(value:string,keyText:string) {
  const raw=fromB64url(keyText);
  if(raw.length!==32)throw new Error("BANK_ENCRYPTION_KEY must be a base64url-encoded 32-byte key.");
  const key=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt"]);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const encrypted=await crypto.subtle.encrypt({name:"AES-GCM",iv},key,new TextEncoder().encode(value));
  return b64url(iv)+"."+b64url(new Uint8Array(encrypted));
}
async function isAuthenticated(request: Request, secret: string) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)theoi_session=([^;]+)/);
  if (!match) return false;
  const [payload, signature] = match[1].split(".");
  if (!payload || !signature) return false;
  const expected = b64url(await hmac(secret, payload));
  if (signature.length !== expected.length) return false;
  const a = new TextEncoder().encode(signature), b = new TextEncoder().encode(expected);
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff !== 0) return false;
  try { return JSON.parse(new TextDecoder().decode(fromB64url(payload))).exp > Date.now(); } catch { return false; }
}
function partnerRow(row: Record<string, unknown>) {
  return {
    id: row.id, partnerCode: row.partner_code, partnerType: row.partner_type,
    legalName: row.legal_name, tradingName: row.trading_name, displayName: row.display_name,
    searchKeywords: row.search_keywords, businessStatus: row.business_status,
    industry: row.industry, website: row.website, countryOfRegistration: row.country_of_registration,
    registrationNumber: row.registration_number, dunsNumber: row.duns_number, lei: row.lei,
    defaultCurrency: row.default_currency, preferredLanguage: row.preferred_language,
    notes: row.notes, createdAt: row.created_at, updatedAt: row.updated_at,
    roles: row.roles ? String(row.roles).split(",") : [], email: row.email ?? null, phone: row.phone ?? null
  };
}
function validatePartner(input: Record<string, unknown>) {
  if (!["company", "individual"].includes(str(input.partnerType))) return "Partner type must be company or individual.";
  if (!str(input.legalName)) return "Legal name is required.";
  if (!Array.isArray(input.roles) || input.roles.length === 0 || input.roles.some(r => !roles.includes(r as Role))) return "Select at least one valid business role.";
  if (input.website && !/^https?:\/\//i.test(str(input.website))) return "Website must start with http:// or https://.";
  if (input.defaultCurrency && !/^[A-Z]{3}$/.test(str(input.defaultCurrency).toUpperCase())) return "Currency must be a three-letter ISO code.";
  return null;
}
async function nextPartnerCode(db: D1Database) {
  const row = await db.prepare("SELECT COALESCE(MAX(CAST(SUBSTR(partner_code, 4) AS INTEGER)),0)+1 AS n FROM business_partners").first<{n:number}>();
  return "BP-" + String(row?.n ?? 1).padStart(6, "0");
}
async function listPartners(db: D1Database, url: URL) {
  const q = str(url.searchParams.get("q")), role = str(url.searchParams.get("role")), status = str(url.searchParams.get("status"));
  const where: string[] = [], params: unknown[] = [];
  if (q) { where.push("(bp.partner_code LIKE ? OR bp.display_name LIKE ? OR bp.legal_name LIKE ? OR bp.trading_name LIKE ? OR bp.registration_number LIKE ?)"); const p = "%" + q + "%"; params.push(p,p,p,p,p); }
  if (role) { if (!roles.includes(role as Role)) return json({error:"Invalid role filter."},400); where.push("EXISTS(SELECT 1 FROM partner_roles r WHERE r.partner_id=bp.id AND r.role=?)"); params.push(role); }
  if (status) { if (!["active","inactive","blocked"].includes(status)) return json({error:"Invalid status filter."},400); where.push("bp.business_status=?"); params.push(status); }
  const page = Math.max(1, Number(url.searchParams.get("page") || 1) || 1), limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || 50) || 50));
  const filter = where.length ? "WHERE " + where.join(" AND ") : "";
  const [count, rows] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS total FROM business_partners bp " + filter).bind(...params).first<{total:number}>(),
    db.prepare(`SELECT bp.*,
      (SELECT GROUP_CONCAT(role, ',') FROM partner_roles WHERE partner_id=bp.id) roles,
      (SELECT value FROM partner_communications c WHERE c.partner_id=bp.id AND c.channel='email' ORDER BY is_primary DESC LIMIT 1) email,
      (SELECT value FROM partner_communications c WHERE c.partner_id=bp.id AND c.channel IN ('phone','mobile') ORDER BY is_primary DESC LIMIT 1) phone
      FROM business_partners bp ${filter} ORDER BY bp.updated_at DESC LIMIT ? OFFSET ?`).bind(...params,limit,(page-1)*limit).all()
  ]);
  return json({items:(rows.results ?? []).map(r=>partnerRow(r as Record<string,unknown>)),total:count?.total ?? 0,page,limit});
}
async function createPartner(db: D1Database, input: Record<string, unknown>) {
  const error = validatePartner(input); if (error) return json({error},400);
  const id = crypto.randomUUID(), timestamp = now(), code = await nextPartnerCode(db);
  const legal = str(input.legalName), display = str(input.displayName) || str(input.tradingName) || legal;
  const statements = [
    db.prepare(`INSERT INTO business_partners(id,partner_code,partner_type,legal_name,trading_name,display_name,search_keywords,business_status,industry,website,country_of_registration,registration_number,duns_number,lei,default_currency,preferred_language,notes,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(id,code,input.partnerType,legal,opt(input.tradingName),display,opt(input.searchKeywords),input.businessStatus || "active",opt(input.industry),opt(input.website),opt(input.countryOfRegistration),opt(input.registrationNumber),opt(input.dunsNumber),opt(input.lei),str(input.defaultCurrency).toUpperCase() || "USD",str(input.preferredLanguage) || "en",opt(input.notes),timestamp,timestamp),
    ...(input.roles as Role[]).map(role=>db.prepare("INSERT INTO partner_roles(partner_id,role,created_at) VALUES(?,?,?)").bind(id,role,timestamp))
  ];
  if (str(input.email)) statements.push(db.prepare("INSERT INTO partner_communications(id,partner_id,channel,value,is_primary,created_at) VALUES(?,?, 'email', ?,1,?)").bind(crypto.randomUUID(),id,str(input.email),timestamp));
  if (str(input.phone)) statements.push(db.prepare("INSERT INTO partner_communications(id,partner_id,channel,value,is_primary,created_at) VALUES(?,?, 'phone', ?,1,?)").bind(crypto.randomUUID(),id,str(input.phone),timestamp));
  await db.batch(statements);
  return json({id,partnerCode:code},201);
}
async function getPartner(db: D1Database, id: string) {
  const row = await db.prepare(`SELECT bp.*,
    (SELECT GROUP_CONCAT(role, ',') FROM partner_roles WHERE partner_id=bp.id) roles,
    (SELECT value FROM partner_communications c WHERE c.partner_id=bp.id AND c.channel='email' ORDER BY is_primary DESC LIMIT 1) email,
    (SELECT value FROM partner_communications c WHERE c.partner_id=bp.id AND c.channel IN ('phone','mobile') ORDER BY is_primary DESC LIMIT 1) phone
    FROM business_partners bp WHERE bp.id=?`).bind(id).first<Record<string,unknown>>();
  if (!row) return json({error:"Business partner not found."},404);
  const [communications,people,addresses,taxIds,customer,supplier,bankAccounts,documents,orgData,relationships] = await Promise.all([
    db.prepare("SELECT * FROM partner_communications WHERE partner_id=? ORDER BY is_primary DESC, channel").bind(id).all(),
    db.prepare("SELECT p.*,(SELECT value FROM partner_communications c WHERE c.person_id=p.id AND c.channel='email' ORDER BY c.is_primary DESC LIMIT 1) email,(SELECT value FROM partner_communications c WHERE c.person_id=p.id AND c.channel IN ('phone','mobile') ORDER BY c.is_primary DESC LIMIT 1) phone FROM partner_people p WHERE p.partner_id=? ORDER BY p.is_primary DESC,p.last_name").bind(id).all(),
    db.prepare("SELECT a.*,GROUP_CONCAT(p.purpose, ',') purposes FROM partner_addresses a LEFT JOIN partner_address_purposes p ON p.address_id=a.id WHERE a.partner_id=? GROUP BY a.id ORDER BY a.created_at DESC").bind(id).all(),
    db.prepare("SELECT * FROM partner_tax_ids WHERE partner_id=? ORDER BY is_primary DESC").bind(id).all(),
    db.prepare("SELECT * FROM customer_profiles WHERE partner_id=?").bind(id).first(),
    db.prepare("SELECT * FROM supplier_profiles WHERE partner_id=?").bind(id).first(),
    db.prepare("SELECT id,bank_name,bank_country,account_holder,account_number_last4,iban_last4,swift_bic,bank_address,currency_code,is_default FROM partner_bank_accounts WHERE partner_id=? ORDER BY is_default DESC").bind(id).all(),
    db.prepare("SELECT id,file_name,content_type,file_size,category,description,uploaded_at FROM partner_documents WHERE partner_id=? ORDER BY uploaded_at DESC").bind(id).all(),\n    db.prepare("SELECT id,scope_type,scope_key,data_json,created_at,updated_at FROM partner_org_data WHERE partner_id=? ORDER BY scope_type,scope_key").bind(id).all(),\n    db.prepare("SELECT r.*,bp.display_name AS related_name,bp.partner_code AS related_code FROM partner_relationships r JOIN business_partners bp ON bp.id=r.related_partner_id WHERE r.partner_id=? ORDER BY r.relationship_type,bp.display_name").bind(id).all()
  ]);
  return json({item:partnerRow(row),communications:communications.results??[],people:people.results??[],addresses:addresses.results??[],taxIds:taxIds.results??[],customerProfile:customer??null,supplierProfile:supplier??null,bankAccounts:bankAccounts.results??[],documents:documents.results??[],orgData:(orgData.results??[]).map((r)=>({...r,data:JSON.parse(String((r as Record<string,unknown>).data_json||"{}"))})),relationships:relationships.results??[]});
}
async function updatePartner(db: D1Database,id:string,input:Record<string,unknown>) {
  const error=validatePartner({...input,roles:Array.isArray(input.roles)?input.roles:["other"]}); if(error)return json({error},400);
  const old=await db.prepare("SELECT id FROM business_partners WHERE id=?").bind(id).first(); if(!old)return json({error:"Business partner not found."},404);
  const timestamp=now();
  const statements=[db.prepare(`UPDATE business_partners SET partner_type=?,legal_name=?,trading_name=?,display_name=?,search_keywords=?,business_status=?,industry=?,website=?,country_of_registration=?,registration_number=?,duns_number=?,lei=?,default_currency=?,preferred_language=?,notes=?,updated_at=? WHERE id=?`).bind(input.partnerType,str(input.legalName),opt(input.tradingName),str(input.displayName)||str(input.tradingName)||str(input.legalName),opt(input.searchKeywords),input.businessStatus||"active",opt(input.industry),opt(input.website),opt(input.countryOfRegistration),opt(input.registrationNumber),opt(input.dunsNumber),opt(input.lei),str(input.defaultCurrency).toUpperCase()||"USD",str(input.preferredLanguage)||"en",opt(input.notes),timestamp,id),
    db.prepare("DELETE FROM partner_roles WHERE partner_id=?").bind(id),
    ...(input.roles as Role[]).map(role=>db.prepare("INSERT INTO partner_roles(partner_id,role,created_at) VALUES(?,?,?)").bind(id,role,timestamp)),
    db.prepare("DELETE FROM partner_communications WHERE partner_id=? AND channel IN ('email','phone')").bind(id),
    ...(str(input.email)?[db.prepare("INSERT INTO partner_communications(id,partner_id,channel,value,is_primary,created_at) VALUES(?,?, 'email', ?,1,?)").bind(crypto.randomUUID(),id,str(input.email),timestamp)]:[]),
    ...(str(input.phone)?[db.prepare("INSERT INTO partner_communications(id,partner_id,channel,value,is_primary,created_at) VALUES(?,?, 'phone', ?,1,?)").bind(crypto.randomUUID(),id,str(input.phone),timestamp)]:[])];
  await db.batch(statements); return json({id,updatedAt:timestamp});
}
async function saveOrgData(db:D1Database,partnerId:string,input:Record<string,unknown>) {
  const scopeType=str(input.scopeType),scopeKey=str(input.scopeKey),data=input.data;
  if(!["company_code","sales_area","purchasing_org"].includes(scopeType))return json({error:"Invalid organizational scope."},400);
  if(!scopeKey||scopeKey.length>40)return json({error:"Organizational unit code is required (maximum 40 characters)."},400);
  if(!isObj(data))return json({error:"Organizational data must be an object."},400);
  const exists=await db.prepare("SELECT id FROM business_partners WHERE id=?").bind(partnerId).first();
  if(!exists)return json({error:"Business partner not found."},404);
  const timestamp=now();
  await db.prepare("INSERT INTO partner_org_data(id,partner_id,scope_type,scope_key,data_json,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(partner_id,scope_type,scope_key) DO UPDATE SET data_json=excluded.data_json,updated_at=excluded.updated_at").bind(crypto.randomUUID(),partnerId,scopeType,scopeKey,JSON.stringify(data),timestamp,timestamp).run();
  return json({saved:true});
}
async function addRelationship(db:D1Database,partnerId:string,input:Record<string,unknown>) {
  const related=str(input.relatedPartnerId),type=str(input.relationshipType);
  if(!related||related===partnerId)return json({error:"Choose a different related business partner."},400);
  if(!["sold_to","ship_to","bill_to","payer","contact_person","parent","subsidiary","other"].includes(type))return json({error:"Invalid relationship type."},400);
  const [a,b]=await Promise.all([db.prepare("SELECT id FROM business_partners WHERE id=?").bind(partnerId).first(),db.prepare("SELECT id FROM business_partners WHERE id=?").bind(related).first()]);
  if(!a||!b)return json({error:"Business partner not found."},404);
  const id=crypto.randomUUID(),t=now();
  await db.prepare("INSERT INTO partner_relationships(id,partner_id,related_partner_id,relationship_type,valid_from,valid_to,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,partnerId,related,type,opt(input.validFrom),opt(input.validTo),opt(input.notes),t,t).run();
  return json({id},201);
}
\nasync function addPerson(db:D1Database,partnerId:string,input:Record<string,unknown>) {
  if(!str(input.firstName)||!str(input.lastName))return json({error:"First name and last name are required."},400);
  const id=crypto.randomUUID(),t=now();
  await db.batch([
    db.prepare("INSERT INTO partner_people(id,partner_id,first_name,middle_name,last_name,salutation,job_title,department,responsibility,preferred_language,preferred_contact_method,is_primary,contact_status,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,partnerId,str(input.firstName),opt(input.middleName),str(input.lastName),opt(input.salutation),opt(input.jobTitle),opt(input.department),opt(input.responsibility),opt(input.preferredLanguage),opt(input.preferredContactMethod),input.isPrimary?1:0,input.status||"active",opt(input.notes),t,t)
  ]);
  if(str(input.email))await db.prepare("INSERT INTO partner_communications(id,person_id,channel,value,is_primary,created_at) VALUES(?,?, 'email', ?,1,?)").bind(crypto.randomUUID(),id,str(input.email),t).run();
  if(str(input.phone))await db.prepare("INSERT INTO partner_communications(id,person_id,channel,value,is_primary,created_at) VALUES(?,?, 'phone', ?,0,?)").bind(crypto.randomUUID(),id,str(input.phone),t).run();
  return json({id},201);
}
async function addAddress(db:D1Database,partnerId:string,input:Record<string,unknown>) {
  if(!str(input.countryCode)||!str(input.streetAddress))return json({error:"Country and street address are required."},400);
  const id=crypto.randomUUID(),t=now();
  await db.prepare("INSERT INTO partner_addresses(id,partner_id,address_name,country_code,state_province,city,district,street_address,address_line_2,postal_code,contact_person,phone,is_default_billing,is_default_shipping,valid_from,valid_to,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,partnerId,opt(input.addressName),str(input.countryCode).toUpperCase(),opt(input.stateProvince),opt(input.city),opt(input.district),str(input.streetAddress),opt(input.addressLine2),opt(input.postalCode),opt(input.contactPerson),opt(input.phone),input.isDefaultBilling?1:0,input.isDefaultShipping?1:0,opt(input.validFrom),opt(input.validTo),t,t).run();
  for(const purpose of Array.isArray(input.purposes)?input.purposes:[]) await db.prepare("INSERT OR IGNORE INTO partner_address_purposes(address_id,purpose) VALUES(?,?)").bind(id,str(purpose)).run();
  return json({id},201);
}
async function addBankAccount(db:D1Database,partnerId:string,input:Record<string,unknown>,env:Env) {
  const accountNumber=str(input.accountNumber), iban=str(input.iban);
  if(!str(input.bankName)||!str(input.bankCountry)||!str(input.accountHolder)||!str(input.currencyCode))return json({error:"Bank name, country, account holder, and currency are required."},400);
  if(!accountNumber&&!iban)return json({error:"Enter an account number or IBAN."},400);
  if(!env.BANK_ENCRYPTION_KEY)return json({error:"Bank encryption is not configured."},503);
  const id=crypto.randomUUID(),t=now();
  const accountEncrypted=accountNumber?await encryptBankValue(accountNumber,env.BANK_ENCRYPTION_KEY):null;
  const ibanEncrypted=iban?await encryptBankValue(iban,env.BANK_ENCRYPTION_KEY):null;
  await db.prepare("INSERT INTO partner_bank_accounts(id,partner_id,bank_name,bank_country,account_holder,account_number_encrypted,iban_encrypted,account_number_last4,iban_last4,swift_bic,bank_address,currency_code,is_default,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,partnerId,str(input.bankName),str(input.bankCountry),str(input.accountHolder),accountEncrypted,ibanEncrypted,accountNumber?accountNumber.slice(-4):null,iban?iban.slice(-4):null,opt(input.swiftBic),opt(input.bankAddress),str(input.currencyCode).toUpperCase(),input.isDefault?1:0,t,t).run();
  return json({id},201);
}
async function addTaxId(db:D1Database,partnerId:string,input:Record<string,unknown>) {
  if(!str(input.identifier))return json({error:"Tax identifier is required."},400);
  const id=crypto.randomUUID();
  await db.prepare("INSERT INTO partner_tax_ids(id,partner_id,tax_id_type,country_code,identifier,is_primary,created_at) VALUES(?,?,?,?,?,?,?)").bind(id,partnerId,input.type||"tax",opt(input.countryCode),str(input.identifier),input.isPrimary?1:0,now()).run();
  return json({id},201);
}


function safeFileName(name:string) { return name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(0,160)||"document"; }
async function uploadDocument(db:D1Database,files:R2BucketLike|undefined,partnerId:string,request:Request) {
  if(!files)return json({error:"Document storage is not enabled for this account. Enable Cloudflare R2 and bind the theoi-documents bucket."},503);
  const partner=await db.prepare("SELECT id FROM business_partners WHERE id=?").bind(partnerId).first();
  if(!partner)return json({error:"Business partner not found."},404);
  const form=await request.formData(),file=form.get("file");
  if(!(file instanceof File))return json({error:"Choose a document to upload."},400);
  if(file.size===0||file.size>10*1024*1024)return json({error:"File must be between 1 byte and 10 MB."},400);
  const name=safeFileName(file.name),id=crypto.randomUUID(),key=`partners/${partnerId}/${id}-${name}`,timestamp=now();
  await files.put(key,await file.arrayBuffer(),{httpMetadata:{contentType:file.type||"application/octet-stream"}});
  try {
    await db.prepare("INSERT INTO partner_documents(id,partner_id,object_key,file_name,content_type,file_size,category,uploaded_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(id,partnerId,key,file.name,file.type||"application/octet-stream",file.size,str(form.get("category"))||"other",timestamp,timestamp).run();
  } catch(error) { await files.delete(key); throw error; }
  return json({id},201);
}
async function downloadDocument(db:D1Database,files:R2BucketLike|undefined,partnerId:string,documentId:string) {
  if(!files)return json({error:"Document storage is not enabled."},503);
  const row=await db.prepare("SELECT object_key,file_name,content_type FROM partner_documents WHERE id=? AND partner_id=?").bind(documentId,partnerId).first<{object_key:string;file_name:string;content_type:string}>();
  if(!row)return json({error:"Document not found."},404);
  const object=await files.get(row.object_key);if(!object?.body)return json({error:"Document file is missing from storage."},404);
  const name=row.file_name.split("\"").join("_").split(String.fromCharCode(10)).join("_").split(String.fromCharCode(13)).join("_");
  return new Response(object.body,{headers:{"Content-Type":row.content_type,"Content-Disposition":`attachment; filename="${name}"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
async function removeDocument(db:D1Database,files:R2BucketLike|undefined,partnerId:string,documentId:string) {
  if(!files)return json({error:"Document storage is not enabled."},503);
  const row=await db.prepare("SELECT object_key FROM partner_documents WHERE id=? AND partner_id=?").bind(documentId,partnerId).first<{object_key:string}>();
  if(!row)return json({error:"Document not found."},404);
  await files.delete(row.object_key);await db.prepare("DELETE FROM partner_documents WHERE id=?").bind(documentId).run();
  return json({deleted:true});
}
async function updatePerson(db:D1Database,id:string,input:Record<string,unknown>) {
  if(!str(input.firstName)||!str(input.lastName))return json({error:"First name and last name are required."},400);
  const t=now();
  const statements=[
    db.prepare("UPDATE partner_people SET first_name=?,middle_name=?,last_name=?,salutation=?,job_title=?,department=?,responsibility=?,preferred_language=?,preferred_contact_method=?,is_primary=?,contact_status=?,notes=?,updated_at=? WHERE id=?").bind(str(input.firstName),opt(input.middleName),str(input.lastName),opt(input.salutation),opt(input.jobTitle),opt(input.department),opt(input.responsibility),opt(input.preferredLanguage),opt(input.preferredContactMethod),input.isPrimary?1:0,input.status||"active",opt(input.notes),t,id),
    db.prepare("DELETE FROM partner_communications WHERE person_id=? AND channel IN ('email','phone')").bind(id),
    ...(str(input.email)?[db.prepare("INSERT INTO partner_communications(id,person_id,channel,value,is_primary,created_at) VALUES(?,?, 'email', ?,1,?)").bind(crypto.randomUUID(),id,str(input.email),t)]:[]),
    ...(str(input.phone)?[db.prepare("INSERT INTO partner_communications(id,person_id,channel,value,is_primary,created_at) VALUES(?,?, 'phone', ?,1,?)").bind(crypto.randomUUID(),id,str(input.phone),t)]:[])
  ];
  await db.batch(statements);
  return json({updated:true});
}
async function deleteOwnedRecord(db:D1Database,table:"partner_people"|"partner_addresses"|"partner_tax_ids"|"partner_bank_accounts"|"partner_relationships",id:string) {
  await db.prepare(`DELETE FROM ${table} WHERE id=?`).bind(id).run();
  return json({deleted:true});
}
async function saveCustomerProfile(db:D1Database,id:string,input:Record<string,unknown>) {
  await db.prepare("INSERT INTO customer_profiles(partner_id,customer_category,customer_segment,market_region,sales_channel,payment_terms,credit_limit_minor,incoterms_code,incoterms_location,preferred_shipping_method,customer_since,lead_source) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(partner_id) DO UPDATE SET customer_category=excluded.customer_category,customer_segment=excluded.customer_segment,market_region=excluded.market_region,sales_channel=excluded.sales_channel,payment_terms=excluded.payment_terms,credit_limit_minor=excluded.credit_limit_minor,incoterms_code=excluded.incoterms_code,incoterms_location=excluded.incoterms_location,preferred_shipping_method=excluded.preferred_shipping_method,customer_since=excluded.customer_since,lead_source=excluded.lead_source").bind(id,opt(input.customerCategory),opt(input.customerSegment),opt(input.marketRegion),opt(input.salesChannel),opt(input.paymentTerms),Number.isSafeInteger(input.creditLimitMinor)?input.creditLimitMinor:null,opt(input.incotermsCode),opt(input.incotermsLocation),opt(input.preferredShippingMethod),opt(input.customerSince),opt(input.leadSource)).run();
  return json({saved:true});
}
async function saveSupplierProfile(db:D1Database,id:string,input:Record<string,unknown>) {
  await db.prepare("INSERT INTO supplier_profiles(partner_id,supplier_category,supplier_reference,payment_terms,incoterms_code,incoterms_location,lead_time_days,minimum_order_quantity,quality_certifications,supplier_status) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(partner_id) DO UPDATE SET supplier_category=excluded.supplier_category,supplier_reference=excluded.supplier_reference,payment_terms=excluded.payment_terms,incoterms_code=excluded.incoterms_code,incoterms_location=excluded.incoterms_location,lead_time_days=excluded.lead_time_days,minimum_order_quantity=excluded.minimum_order_quantity,quality_certifications=excluded.quality_certifications,supplier_status=excluded.supplier_status").bind(id,opt(input.supplierCategory),opt(input.supplierReference),opt(input.paymentTerms),opt(input.incotermsCode),opt(input.incotermsLocation),Number.isInteger(input.leadTimeDays)?input.leadTimeDays:null,opt(input.minimumOrderQuantity),JSON.stringify(Array.isArray(input.qualityCertifications)?input.qualityCertifications:[]),input.status||"active").run();
  return json({saved:true});
}
export default {
  async fetch(request:Request,env:Env):Promise<Response>{
    const url=new URL(request.url),path=url.pathname;
    if(path==="/health")return json({status:"ok",service:"theoi",timestamp:now()});
    if(path==="/api/auth/login"&&request.method==="POST"){
      const body=await request.json().catch(()=>null) as Record<string,unknown>|null;
      if(!body||!secureEqual(str(body.password),env.APP_PASSWORD))return json({error:"Invalid password."},401);
      const token=await sessionCookie(env.SESSION_SECRET);
      const secure=new URL(request.url).protocol==="https:" ? "; Secure" : "";
      return json({authenticated:true},200,{"Set-Cookie":`theoi_session=${token}; HttpOnly${secure}; SameSite=Strict; Path=/; Max-Age=604800`});
    }
    if(path==="/api/auth/session"&&request.method==="GET")return json({authenticated:await isAuthenticated(request,env.SESSION_SECRET)});
    if(path==="/api/auth/logout"&&request.method==="POST"){
      const secure=new URL(request.url).protocol==="https:" ? "; Secure" : "";
      return json({authenticated:false},200,{"Set-Cookie":`theoi_session=; HttpOnly${secure}; SameSite=Strict; Path=/; Max-Age=0`});
    }
    if(!path.startsWith("/api/"))return json({error:"Not Found"},404);
    if(!await isAuthenticated(request,env.SESSION_SECRET))return json({error:"Authentication required."},401);
    try{
      if(path==="/api/contacts"&&request.method==="GET")return await listPartners(env.DB,url);
      if(path==="/api/contacts"&&request.method==="POST")return await createPartner(env.DB,await request.json() as Record<string,unknown>);
      const detail=path.match(/^\/api\/contacts\/([\w-]+)$/);
      if(detail?.[1]&&request.method==="GET")return await getPartner(env.DB,detail[1]);
      if(detail?.[1]&&request.method==="PUT")return await updatePartner(env.DB,detail[1],await request.json() as Record<string,unknown>);
      const orgData=path.match(/^\/api\/contacts\/([\w-]+)\/org-data$/);
      if(orgData?.[1]&&request.method==="PUT")return await saveOrgData(env.DB,orgData[1],await request.json() as Record<string,unknown>);
      const relationships=path.match(/^\/api\/contacts\/([\w-]+)\/relationships$/);
      if(relationships?.[1]&&request.method==="POST")return await addRelationship(env.DB,relationships[1],await request.json() as Record<string,unknown>);
      const people=path.match(/^\/api\/contacts\/([\w-]+)\/people$/);
      if(people?.[1]&&request.method==="POST")return await addPerson(env.DB,people[1],await request.json() as Record<string,unknown>);
      const addresses=path.match(/^\/api\/contacts\/([\w-]+)\/addresses$/);
      if(addresses?.[1]&&request.method==="POST")return await addAddress(env.DB,addresses[1],await request.json() as Record<string,unknown>);
      const tax=path.match(/^\/api\/contacts\/([\w-]+)\/tax-ids$/);
      if(tax?.[1]&&request.method==="POST")return await addTaxId(env.DB,tax[1],await request.json() as Record<string,unknown>);
      const bank=path.match(/^\/api\/contacts\/([\w-]+)\/bank-accounts$/);
      if(bank?.[1]&&request.method==="POST")return await addBankAccount(env.DB,bank[1],await request.json() as Record<string,unknown>,env);
      const relationship=path.match(/^\/api\/contacts\/relationships\/([\w-]+)$/);\n      if(relationship?.[1]&&request.method==="DELETE")return await deleteOwnedRecord(env.DB,"partner_relationships",relationship[1]);\n      const person=path.match(/^\/api\/contacts\/people\/([\w-]+)$/);
      if(person?.[1]&&request.method==="PUT")return await updatePerson(env.DB,person[1],await request.json() as Record<string,unknown>);
      if(person?.[1]&&request.method==="DELETE")return await deleteOwnedRecord(env.DB,"partner_people",person[1]);
      const address=path.match(/^\/api\/contacts\/addresses\/([\w-]+)$/);
      if(address?.[1]&&request.method==="DELETE")return await deleteOwnedRecord(env.DB,"partner_addresses",address[1]);
      const taxId=path.match(/^\/api\/contacts\/tax-ids\/([\w-]+)$/);
      if(taxId?.[1]&&request.method==="DELETE")return await deleteOwnedRecord(env.DB,"partner_tax_ids",taxId[1]);
      const docs=path.match(/^\/api\/contacts\/([\w-]+)\/documents$/);
      if(docs?.[1]&&request.method==="POST")return await uploadDocument(env.DB,env.FILES,docs[1],request);
      const doc=path.match(/^\/api\/contacts\/([\w-]+)\/documents\/([\w-]+)$/);
      if(doc?.[1]&&request.method==="GET")return await downloadDocument(env.DB,env.FILES,doc[1],doc[2]);
      if(doc?.[1]&&doc[2]&&request.method==="DELETE")return await removeDocument(env.DB,env.FILES,doc[1],doc[2]);
      const bankId=path.match(/^\/api\/contacts\/bank-accounts\/([\w-]+)$/);
      if(bankId?.[1]&&request.method==="DELETE")return await deleteOwnedRecord(env.DB,"partner_bank_accounts",bankId[1]);
      const customer=path.match(/^\/api\/contacts\/([\w-]+)\/customer-profile$/);
      if(customer?.[1]&&request.method==="PUT")return await saveCustomerProfile(env.DB,customer[1],await request.json() as Record<string,unknown>);
      const supplier=path.match(/^\/api\/contacts\/([\w-]+)\/supplier-profile$/);
      if(supplier?.[1]&&request.method==="PUT")return await saveSupplierProfile(env.DB,supplier[1],await request.json() as Record<string,unknown>);
      return json({error:"Not found."},404);
    }catch(error:unknown){return json({error:"Contacts request failed.",detail:error instanceof Error?error.message:String(error)},500);}
  }
};
