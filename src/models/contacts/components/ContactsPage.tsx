import { useEffect, useState } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow
} from "@astryxdesign/core/Table";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import {
  contactsApi,
  type BusinessPartnerInput,
  type BusinessPartnerListItem
} from "../../models/contacts/api";

type View = "list" | "create" | "detail";
type DetailTab =
  | "overview"
  | "general"
  | "contacts"
  | "addresses"
  | "business"
  | "financial"
  | "documents"
  | "notes";

const roleOptions = [
  { value: "customer", label: "Customer" },
  { value: "supplier", label: "Supplier" },
  { value: "agent", label: "Agent" },
  { value: "distributor", label: "Distributor" },
  { value: "other", label: "Other" }
];

const typeOptions = [
  { value: "company", label: "Company" },
  { value: "individual", label: "Individual" }
];

const statusOptions = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "blocked", label: "Blocked" }
];

const detailTabs: Array<{ value: DetailTab; label: string }> = [
  { value: "overview", label: "Overview" },
  { value: "general", label: "General" },
  { value: "contacts", label: "Contacts" },
  { value: "addresses", label: "Addresses" },
  { value: "business", label: "Business" },
  { value: "financial", label: "Financial" },
  { value: "documents", label: "Documents" },
  { value: "notes", label: "Notes" }
];

function statusVariant(status: string): "success" | "neutral" | "danger" {
  if (status === "active") return "success";
  if (status === "blocked") return "danger";
  return "neutral";
}

export default function ContactsPage() {
  const [view, setView] = useState<View>("list");
  const [items, setItems] = useState<BusinessPartnerListItem[]>([]);
  const [selected, setSelected] = useState<BusinessPartnerListItem | null>(null);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [detailTab, setDetailTab] = useState<DetailTab>("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [partnerType, setPartnerType] = useState("company");
  const [legalName, setLegalName] = useState("");
  const [tradingName, setTradingName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [newRole, setNewRole] = useState("customer");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");

  async function loadPartners() {
    setLoading(true);
    setError("");
    try {
      const result = await contactsApi.list({ q: query, role, status });
      setItems(result.items);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load business partners.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPartners();
  }, [query, role, status]);

  function openCreate() {
    setError("");
    setLegalName("");
    setTradingName("");
    setDisplayName("");
    setCountry("");
    setEmail("");
    setPhone("");
    setWebsite("");
    setPartnerType("company");
    setNewRole("customer");
    setView("create");
  }

  async function savePartner() {
    const payload: BusinessPartnerInput = {
      partnerType: partnerType as "company" | "individual",
      legalName,
      tradingName,
      displayName,
      roles: [newRole as BusinessPartnerInput["roles"][number]],
      countryOfRegistration: country,
      email,
      phone,
      website
    };

    setLoading(true);
    setError("");
    try {
      const created = await contactsApi.create(payload);
      const detail = await contactsApi.get(created.id);
      setSelected(detail.item);
      setDetailTab("overview");
      setView("detail");
      await loadPartners();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create business partner.");
    } finally {
      setLoading(false);
    }
  }

  async function openPartner(partner: BusinessPartnerListItem) {
    setLoading(true);
    setError("");
    try {
      const detail = await contactsApi.get(partner.id);
      setSelected(detail.item);
      setDetailTab("overview");
      setView("detail");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load business partner.");
    } finally {
      setLoading(false);
    }
  }

  const pageHeader = (
    <HStack align="center" justify="between">
      <VStack gap="xs">
        <Heading level={1}>Contacts</Heading>
        <Text>Manage customers, suppliers, and business partner master data.</Text>
      </VStack>
      <Button label="New business partner" onClick={openCreate} />
    </HStack>
  );

  if (view === "create") {
    return (
      <VStack gap="lg">
        <HStack align="center" justify="between">
          <VStack gap="xs">
            <Heading level={1}>New business partner</Heading>
            <Text>Create one master record and assign one or more business roles.</Text>
          </VStack>
          <Button label="Back to contacts" variant="secondary" onClick={() => setView("list")} />
        </HStack>
        {error ? <Text color="danger">{error}</Text> : null}
        <VStack gap="md">
          <Heading level={2}>General information</Heading>
          <HStack gap="md">
            <Selector label="Partner type" options={typeOptions} value={partnerType} onChange={setPartnerType} />
            <Selector label="Business role" options={roleOptions} value={newRole} onChange={setNewRole} />
          </HStack>
          <HStack gap="md">
            <TextInput label="Legal name" value={legalName} onChange={setLegalName} placeholder="Registered legal name" />
            <TextInput label="Trading name" value={tradingName} onChange={setTradingName} placeholder="Trading or brand name" />
          </HStack>
          <TextInput label="Display name" value={displayName} onChange={setDisplayName} placeholder="Name shown across the workspace" />
          <HStack gap="md">
            <TextInput label="Country of registration" value={country} onChange={setCountry} placeholder="Country or ISO code" />
            <TextInput label="Website" value={website} onChange={setWebsite} placeholder="https://" />
          </HStack>
          <Heading level={2}>Primary communication</Heading>
          <HStack gap="md">
            <TextInput label="Email" value={email} onChange={setEmail} placeholder="name@company.com" />
            <TextInput label="Phone" value={phone} onChange={setPhone} placeholder="+1 ..." />
          </HStack>
          <HStack gap="sm">
            <Button label={loading ? "Saving…" : "Create business partner"} onClick={() => void savePartner()} isDisabled={loading || !legalName.trim()} />
            <Button label="Cancel" variant="secondary" onClick={() => setView("list")} />
          </HStack>
        </VStack>
      </VStack>
    );
  }

  if (view === "detail" && selected) {
    return (
      <VStack gap="lg">
        <HStack align="center" justify="between">
          <VStack gap="xs">
            <Heading level={1}>{selected.displayName}</Heading>
            <HStack align="center" gap="sm">
              <Text>{selected.partnerCode}</Text>
              <Badge label={selected.partnerType === "company" ? "Company" : "Individual"} />
              <Badge label={selected.businessStatus} variant={statusVariant(selected.businessStatus)} />
              {selected.roles.map((itemRole) => <Badge key={itemRole} label={itemRole} />)}
            </HStack>
          </VStack>
          <Button label="Back to contacts" variant="secondary" onClick={() => setView("list")} />
        </HStack>
        <TabList value={detailTab} onChange={(value) => setDetailTab(value as DetailTab)}>
          {detailTabs.map((tab) => <Tab key={tab.value} value={tab.value} label={tab.label} />)}
        </TabList>
        {detailTab === "overview" ? (
          <VStack gap="md">
            <Heading level={2}>Business partner overview</Heading>
            <HStack gap="xl">
              <VStack gap="xs">
                <Text color="secondary">Legal name</Text>
                <Text>{selected.legalName}</Text>
              </VStack>
              <VStack gap="xs">
                <Text color="secondary">Country</Text>
                <Text>{selected.countryOfRegistration || "—"}</Text>
              </VStack>
              <VStack gap="xs">
                <Text color="secondary">Default currency</Text>
                <Text>{selected.defaultCurrency}</Text>
              </VStack>
            </HStack>
            <HStack gap="xl">
              <VStack gap="xs">
                <Text color="secondary">Email</Text>
                <Text>{selected.email || "—"}</Text>
              </VStack>
              <VStack gap="xs">
                <Text color="secondary">Phone</Text>
                <Text>{selected.phone || "—"}</Text>
              </VStack>
              <VStack gap="xs">
                <Text color="secondary">Website</Text>
                <Text>{selected.website || "—"}</Text>
              </VStack>
            </HStack>
          </VStack>
        ) : (
          <VStack gap="sm">
            <Heading level={2}>{detailTabs.find((tab) => tab.value === detailTab)?.label}</Heading>
            <Text>Fields and related records for this section will appear here as the module is completed.</Text>
          </VStack>
        )}
      </VStack>
    );
  }

  return (
    <VStack gap="lg">
      {pageHeader}
      {error ? <Text color="danger">{error}</Text> : null}
      <HStack gap="md" align="end">
        <TextInput label="Search business partners" value={query} onChange={setQuery} placeholder="Name, partner code, or registration number" />
        <Selector label="Business role" options={[{ value: "", label: "All roles" }, ...roleOptions]} value={role} onChange={setRole} />
        <Selector label="Status" options={statusOptions} value={status} onChange={setStatus} />
      </HStack>
      <HStack align="center" justify="between">
        <Heading level={2}>Business partners</Heading>
        <Text>{loading ? "Loading…" : `${items.length} records`}</Text>
      </HStack>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Business partner</TableHeaderCell>
            <TableHeaderCell>Partner code</TableHeaderCell>
            <TableHeaderCell>Roles</TableHeaderCell>
            <TableHeaderCell>Country</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Primary email</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((partner) => (
            <TableRow key={partner.id}>
              <TableCell>
                <Button label={partner.displayName} variant="tertiary" onClick={() => void openPartner(partner)} />
              </TableCell>
              <TableCell>{partner.partnerCode}</TableCell>
              <TableCell>{partner.roles.join(", ")}</TableCell>
              <TableCell>{partner.countryOfRegistration || "—"}</TableCell>
              <TableCell><Badge label={partner.businessStatus} variant={statusVariant(partner.businessStatus)} /></TableCell>
              <TableCell>{partner.email || "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {!loading && items.length === 0 ? (
        <VStack gap="sm">
          <Text>No business partners found.</Text>
          <Button label="Create your first business partner" onClick={openCreate} />
        </VStack>
      ) : null}
    </VStack>
  );
}
