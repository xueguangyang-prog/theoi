export type PartnerType = "company" | "individual";

export type PartnerStatus = "active" | "inactive" | "blocked";

export type PartnerRole =
  | "customer"
  | "supplier"
  | "agent"
  | "distributor"
  | "other";

export type CommunicationChannel =
  | "email"
  | "phone"
  | "mobile"
  | "whatsapp";

export type AddressPurpose =
  | "registered"
  | "office"
  | "billing"
  | "shipping"
  | "warehouse"
  | "other";

export interface BusinessPartner {
  id: string;
  partnerCode: string;
  partnerType: PartnerType;
  legalName: string;
  tradingName?: string;
  displayName: string;
  searchKeywords?: string;
  businessStatus: PartnerStatus;
  roles: PartnerRole[];
  industry?: string;
  website?: string;
  countryOfRegistration?: string;
  registrationNumber?: string;
  dunsNumber?: string;
  lei?: string;
  defaultCurrency: string;
  preferredLanguage: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerPerson {
  id: string;
  partnerId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  salutation?: string;
  jobTitle?: string;
  department?: string;
  responsibility?: string;
  preferredLanguage?: string;
  preferredContactMethod?: "email" | "phone" | "whatsapp";
  isPrimary: boolean;
  status: "active" | "inactive";
  notes?: string;
}

export interface PartnerCommunication {
  id: string;
  partnerId?: string;
  personId?: string;
  channel: CommunicationChannel;
  value: string;
  label?: string;
  isPrimary: boolean;
}

export interface PartnerAddress {
  id: string;
  partnerId: string;
  addressName?: string;
  purposes: AddressPurpose[];
  countryCode: string;
  stateProvince?: string;
  city?: string;
  district?: string;
  streetAddress: string;
  addressLine2?: string;
  postalCode?: string;
  contactPerson?: string;
  phone?: string;
  isDefaultBilling: boolean;
  isDefaultShipping: boolean;
  validFrom?: string;
  validTo?: string;
}

export interface PartnerTaxId {
  id: string;
  partnerId: string;
  type: "tax" | "vat" | "registration" | "other";
  countryCode?: string;
  identifier: string;
  isPrimary: boolean;
}

export interface PartnerBankAccount {
  id: string;
  partnerId: string;
  bankName: string;
  bankCountry: string;
  accountHolder: string;
  /** Plaintext is never returned from persistence; use a masked display value. */
  maskedAccountNumber?: string;
  maskedIban?: string;
  swiftBic?: string;
  bankAddress?: string;
  currencyCode: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  partnerId: string;
  customerCategory?: string;
  customerSegment?: string;
  marketRegion?: string;
  salesChannel?: string;
  paymentTerms?: string;
  /** Integer in the currency's minor unit. */
  creditLimitMinor?: number;
  incotermsCode?: string;
  incotermsLocation?: string;
  preferredShippingMethod?: string;
  customerSince?: string;
  leadSource?: string;
}

export interface SupplierProfile {
  partnerId: string;
  supplierCategory?: string;
  supplierReference?: string;
  paymentTerms?: string;
  incotermsCode?: string;
  incotermsLocation?: string;
  leadTimeDays?: number;
  minimumOrderQuantity?: string;
  qualityCertifications?: string[];
  status: PartnerStatus;
}

export type PartnerOrgScope = "company_code" | "sales_area" | "purchasing_org";
export interface PartnerOrgData { id:string; partnerId:string; scopeType:PartnerOrgScope; scopeKey:string; data:Record<string,unknown>; }
export interface PartnerRelationship { id:string; partnerId:string; relatedPartnerId:string; relationshipType:"sold_to"|"ship_to"|"bill_to"|"payer"|"contact_person"|"parent"|"subsidiary"|"other"; validFrom?:string; validTo?:string; notes?:string; }
