# Module Development Standard

This document defines the minimum contract for every business module. It is preparation guidance; it does not implement any module.

## Module structure
A module should use only the directories it needs, following this pattern:

```text
src/models/<module>/
├── models/
├── repositories/
├── services/
├── api/
├── components/
├── workflows/
├── tests/
└── index.ts
```

## Responsibilities
- `models/`: domain types, invariants, and value objects. No UI or database SDK imports.
- `repositories/`: persistence interfaces and D1 implementations.
- `services/`: use cases and orchestration. Enforce business rules here.
- `api/`: input/output schemas and transport handlers.
- `components/`: module-specific UI, only after explicit page/UI authorization.
- `workflows/`: multi-step business processes and state transitions.
- `tests/`: module unit and integration tests.
- `index.ts`: public exports only.

## Module rules
1. Every module owns its tables and migrations.
2. Other modules must not query another module's tables directly.
3. Cross-module communication uses exported service contracts or explicit events.
4. Avoid circular dependencies.
5. Keep calculations in domain services, not UI components.
6. Validate data at boundaries and enforce invariants in domain services.
7. Use stable identifiers; do not use display names as foreign keys.
8. Keep external provider APIs behind integration adapters.
9. Add tests for business rules, invalid transitions, and persistence behavior.
10. A module is not complete until its schema, service contract, error cases, tests, and documentation are reviewed.

## Recommended delivery sequence
1. Define scope, entities, and lifecycle.
2. Define service/API contracts.
3. Define D1 schema and migration.
4. Implement domain models and validation.
5. Implement repositories.
6. Implement services and tests.
7. Add API adapters.
8. Add UI only after explicit authorization.
9. Verify migration, tests, typecheck, and deployment preview.

## Initial module order
1. Contacts
2. Products
3. CRM
4. Pricing and quotations
5. Sales
6. Purchases
7. Inventory
8. Logistics and trade documents
9. Finance
10. Reporting

Contacts and products are foundational reference data. Confirm dependencies before starting each later module.
