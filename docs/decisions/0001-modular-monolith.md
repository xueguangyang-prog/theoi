# ADR 0001: Modular Monolith

- Status: Accepted
- Date: 2026-12-21

## Context
The system is for one operator in one company. Expected complexity does not justify independent services, distributed deployment, or a multi-tenant permission framework.

## Decision
Use one TypeScript application deployed to Cloudflare Workers, organized as business modules with explicit public contracts. Use D1 for relational data and R2 for file objects.

## Consequences
- Simpler deployment and lower operational overhead.
- Module boundaries remain explicit within one codebase.
- Cross-module access must go through exported contracts.
- A module can be extracted later only if a concrete scaling or ownership need emerges.
