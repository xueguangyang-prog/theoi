# Business Module Boundary

This directory contains business modules only. Each module owns its domain models, repositories, services, API contracts, workflows, tests, and public exports.

Do not add cross-cutting infrastructure here; use `src/core`. Do not import another module's internal files or query its tables directly. See `docs/architecture/module-development-standard.md`.
