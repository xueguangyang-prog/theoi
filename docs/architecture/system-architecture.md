# theoi System Architecture

## Purpose
A single-company, single-operator international trade management system. The initial interface language is English and the base currency is USD.

## Deployment shape
- One repository and one application.
- Modular monolith deployed to Cloudflare Workers.
- React + TypeScript client built with Vite.
- Cloudflare D1 for relational business records.
- Cloudflare R2 for uploaded files and trade documents.
- No microservices, tenant framework, or complex role-based access control.

## Runtime boundaries
- `src/app`: application bootstrap, route registration, and module registry.
- `src/core`: cross-cutting infrastructure and stable domain primitives.
- `src/models`: business modules. Each module owns its domain rules and persistence adapters.
- `src/ui`: shared UI primitives and design-system integration. Business modules may compose these but should not create competing global UI systems.
- `src/api`: transport adapters, middleware, and request/response contracts.
- `src/integrations`: external service adapters.
- `src/shared`: small, dependency-light shared types and utilities.
- `database/migrations`: ordered, immutable schema migrations.
- `docs`: architecture decisions and module contracts.

## Dependency direction
1. UI and API adapters call module application services.
2. Module services use their own repositories and domain models.
3. Modules may depend on stable contracts exported by another module, not its internal files or tables.
4. Core may not import business modules.
5. Infrastructure details must not leak into domain models.

## Data and audit principles
- Persist timestamps in UTC.
- Use explicit status transitions for confirmed business records.
- Preserve historical snapshots for values that may change later, including exchange rates and product descriptions used in issued documents.
- Do not silently rewrite confirmed commercial records; use revisions, cancellation, or reversal workflows.
- Keep database schema changes in migrations.

## Security baseline
- Require authenticated access before exposing business data.
- No multi-user role matrix in the initial scope.
- Keep secrets in Cloudflare secrets, never in source control.
- Validate all external input at API boundaries.
- Restrict file types and sizes for uploads; store file metadata in D1 and binary objects in R2.
- Establish backup and restore procedures before production business use.
