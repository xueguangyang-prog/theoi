# theoi

Personal, single-company international trade management system.

## Architecture
- Modular monolith on Cloudflare Workers
- TypeScript; React + Vite frontend foundation (no UI pages yet)
- Cloudflare D1 for relational business data
- Cloudflare R2 for file and trade-document storage
- Astryx is the intended design system; integration is pending compatibility validation

## Confirmed business decisions
- Single operator and one company; no multi-tenant model or role-based permission framework
- Base currency: USD
- Multi-currency transactions supported; exchange rates are entered manually
- Every confirmed business document must retain its own exchange-rate snapshot
- English is the initial interface language
- Pages and business modules are not to be developed without explicit authorization

## Repository status
This repository currently contains the system directory structure and technical foundation only. No UI pages or business workflows have been implemented.

## Commands
- `npm install`
- `npm run dev:worker`
- `npm run typecheck`
- `npm run test`

Worker deployment is intentionally not performed as part of repository initialization.
