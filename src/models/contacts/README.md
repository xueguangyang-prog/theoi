# Contacts — Business Partner Master Data

Contacts is the system of record for organizations and people that participate in trade.

## Identity and roles

- A business partner receives one globally unique `BP-######` code.
- A partner may hold multiple roles at the same time: customer, supplier, agent, distributor, or other.
- A company and its people are separate records. One company may have multiple associated people.
- Customer and supplier profiles extend the same partner identity; they do not create duplicate partner records.

## Owned data

- Business partner identity and registration data
- Partner roles
- People and communication channels
- Addresses and address purposes
- Tax identifiers
- Bank account references
- Customer and supplier default profiles

## Boundaries

Contacts stores default master data only. Transaction-specific prices, payment execution, credit exposure, and logistics events belong to their respective modules. Confirmed business documents must snapshot the relevant partner name, address, contact, terms, and currency values.

Bank account secrets must be encrypted before persistence and must never be returned in plaintext from ordinary Contacts APIs. UI display is masked by default.

## Initial database migration

`database/migrations/0001_contacts.sql`
