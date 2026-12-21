import type { BusinessPartner } from "./models";

export interface BusinessPartnerInput {
  partnerType: "company" | "individual";
  legalName: string;
  tradingName?: string;
  displayName?: string;
  searchKeywords?: string;
  businessStatus?: "active" | "inactive" | "blocked";
  roles: Array<"customer" | "supplier" | "agent" | "distributor" | "other">;
  industry?: string;
  website?: string;
  countryOfRegistration?: string;
  registrationNumber?: string;
  dunsNumber?: string;
  lei?: string;
  defaultCurrency?: string;
  preferredLanguage?: string;
  notes?: string;
  email?: string;
  phone?: string;
}
export interface BusinessPartnerListItem extends BusinessPartner { [key: string]: unknown; email?: string | null; phone?: string | null }
export interface BusinessPartnerDetail {
  item: BusinessPartnerListItem;
  communications: Array<Record<string, unknown>>;
  people: Array<Record<string, unknown>>;
  addresses: Array<Record<string, unknown>>;
  taxIds: Array<Record<string, unknown>>;
  customerProfile: Record<string, unknown> | null;
  supplierProfile: Record<string, unknown> | null;
  bankAccounts: Array<Record<string, unknown>>;
  documents: Array<Record<string, unknown>>;\n  orgData: Array<Record<string, unknown>>;\n  relationships: Array<Record<string, unknown>>;
}
export interface AddressInput {
  addressName?: string; purposes: string[]; countryCode: string; stateProvince?: string;
  city?: string; district?: string; streetAddress: string; addressLine2?: string;
  postalCode?: string; contactPerson?: string; phone?: string; isDefaultBilling?: boolean;
  isDefaultShipping?: boolean; validFrom?: string; validTo?: string;
}
export interface PersonInput {
  firstName: string; middleName?: string; lastName: string; salutation?: string;
  jobTitle?: string; department?: string; responsibility?: string;
  preferredLanguage?: string; preferredContactMethod?: string; isPrimary?: boolean;
  status?: "active" | "inactive"; notes?: string; email?: string; phone?: string;
  communications?: Array<{channel:string;value:string;label?:string;isPrimary?:boolean}>;
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, { ...init, credentials: "same-origin", headers: { "Content-Type": "application/json", ...init?.headers } });
  const payload = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(payload.error ?? `Request failed with status ${response.status}`);
  return payload;
}
export const contactsApi = {
  session() { return request<{authenticated:boolean}>("/api/auth/session"); },
  login(password:string) { return request<{authenticated:boolean}>("/api/auth/login",{method:"POST",body:JSON.stringify({password})}); },
  logout() { return request<{authenticated:boolean}>("/api/auth/logout",{method:"POST"}); },
  list(params:{q?:string;role?:string;status?:string;page?:number;limit?:number}={}) {
    const query=new URLSearchParams();
    Object.entries(params).forEach(([key,value])=>{if(value!==undefined&&value!=="")query.set(key,String(value));});
    return request<{items:BusinessPartnerListItem[];total:number;page:number;limit:number}>(`/api/contacts${query.size?`?${query}`:""}`);
  },
  get(id:string) { return request<BusinessPartnerDetail>(`/api/contacts/${encodeURIComponent(id)}`); },
  create(input:BusinessPartnerInput) { return request<{id:string;partnerCode:string}>("/api/contacts",{method:"POST",body:JSON.stringify(input)}); },
  update(id:string,input:BusinessPartnerInput) { return request<{id:string;updatedAt:string}>(`/api/contacts/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify(input)}); },
  addPerson(id:string,input:PersonInput) { return request<{id:string}>(`/api/contacts/${encodeURIComponent(id)}/people`,{method:"POST",body:JSON.stringify(input)}); },
  addAddress(id:string,input:AddressInput) { return request<{id:string}>(`/api/contacts/${encodeURIComponent(id)}/addresses`,{method:"POST",body:JSON.stringify(input)}); },
  addTaxId(id:string,input:{type:string;countryCode?:string;identifier:string;isPrimary?:boolean}) { return request<{id:string}>(`/api/contacts/${encodeURIComponent(id)}/tax-ids`,{method:"POST",body:JSON.stringify(input)}); },
  addBankAccount(id:string,input:{bankName:string;bankCountry:string;accountHolder:string;accountNumber?:string;iban?:string;swiftBic?:string;bankAddress?:string;currencyCode:string;isDefault?:boolean}) { return request<{id:string}>(`/api/contacts/${encodeURIComponent(id)}/bank-accounts`,{method:"POST",body:JSON.stringify(input)}); },
  saveCustomerProfile(id:string,input:Record<string,unknown>) { return request<{saved:boolean}>(`/api/contacts/${encodeURIComponent(id)}/customer-profile`,{method:"PUT",body:JSON.stringify(input)}); },
  saveSupplierProfile(id:string,input:Record<string,unknown>) { return request<{saved:boolean}>(`/api/contacts/${encodeURIComponent(id)}/supplier-profile`,{method:"PUT",body:JSON.stringify(input)}); },\n  saveOrgData(id:string,input:{scopeType:"company_code"|"sales_area"|"purchasing_org";scopeKey:string;data:Record<string,unknown>}) { return request<{saved:boolean}>(`/api/contacts/${encodeURIComponent(id)}/org-data`,{method:"PUT",body:JSON.stringify(input)}); },\n  addRelationship(id:string,input:{relatedPartnerId:string;relationshipType:string;validFrom?:string;validTo?:string;notes?:string}) { return request<{id:string}>(`/api/contacts/${encodeURIComponent(id)}/relationships`,{method:"POST",body:JSON.stringify(input)}); },\n  deleteRelationship(id:string) { return request<{deleted:boolean}>(`/api/contacts/relationships/${encodeURIComponent(id)}`,{method:"DELETE"}); },
  updatePerson(id:string,input:PersonInput) { return request<{updated:boolean}>(`/api/contacts/people/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify(input)}); },
  deletePerson(id:string) { return request<{deleted:boolean}>(`/api/contacts/people/${encodeURIComponent(id)}`,{method:"DELETE"}); },
  deleteAddress(id:string) { return request<{deleted:boolean}>(`/api/contacts/addresses/${encodeURIComponent(id)}`,{method:"DELETE"}); },
  deleteTaxId(id:string) { return request<{deleted:boolean}>(`/api/contacts/tax-ids/${encodeURIComponent(id)}`,{method:"DELETE"}); },
  deleteBankAccount(id:string) { return request<{deleted:boolean}>(`/api/contacts/bank-accounts/${encodeURIComponent(id)}`,{method:"DELETE"}); },
  async uploadDocument(id:string,file:File) {
    const form=new FormData();form.append("file",file);
    const response=await fetch(`/api/contacts/${encodeURIComponent(id)}/documents`,{method:"POST",credentials:"same-origin",body:form});
    const payload=await response.json() as {id?:string;error?:string};
    if(!response.ok)throw new Error(payload.error||"Document upload failed.");
    return payload;
  },
  downloadDocument(id:string,documentId:string) { return fetch(`/api/contacts/${encodeURIComponent(id)}/documents/${encodeURIComponent(documentId)}`,{credentials:"same-origin"}); },
  deleteDocument(id:string,documentId:string) { return request<{deleted:boolean}>(`/api/contacts/${encodeURIComponent(id)}/documents/${encodeURIComponent(documentId)}`,{method:"DELETE"}); },
};
