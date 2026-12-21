import type { BusinessPartner, PartnerRole, PartnerStatus, PartnerType } from "./models";

export interface BusinessPartnerInput {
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

export interface BusinessPartnerListItem extends BusinessPartner {
  email?: string | null;
  phone?: string | null;
}

export interface BusinessPartnerDetail {
  item: BusinessPartnerListItem;
  people: Array<Record<string, unknown>>;
  addresses: Array<Record<string, unknown>>;
  taxIds: Array<Record<string, unknown>>;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    }
  });
  const payload = await response.json() as T & { error?: string };
  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed with status ${response.status}`);
  }
  return payload;
}

export const contactsApi = {
  list(params: { q?: string; role?: string; status?: string } = {}) {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.role) query.set("role", params.role);
    if (params.status) query.set("status", params.status);
    return request<{ items: BusinessPartnerListItem[] }>(
      `/api/contacts${query.size ? `?${query.toString()}` : ""}`
    );
  },

  get(id: string) {
    return request<BusinessPartnerDetail>(`/api/contacts/${encodeURIComponent(id)}`);
  },

  create(input: BusinessPartnerInput) {
    return request<{ id: string; partnerCode: string }>("/api/contacts", {
      method: "POST",
      body: JSON.stringify(input)
    });
  }
};
