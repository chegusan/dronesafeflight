# DroneSafeFlight Technology Stack

**Version:** 1.1 — proposed  
**Status:** Approved  
**Date:** 2026-12-04

## Purpose and status

This document records the approved technology choices for the DroneSafeFlight frontend-first MVP. Approval of a technology does not claim that its integration or operational behavior has already been tested. Open-Meteo is the approved primary weather data provider; the attached TD-001 evidence establishes feasibility for the tested requests, subject to the limitations below.

The stack is intended to keep the application portable: Vite builds static web assets that can be served locally, privately, or publicly without rewriting the React application. Hosting, domain, and provider access conditions may change when deployment changes.

## Approved stack

| Concern | Approved technology | Intended use |
|---|---|---|
| Language | TypeScript | Application and domain code |
| UI | React | Interactive single-page frontend |
| UI type definitions | @types/react, @types/react-dom (devDependencies) | TypeScript strict JSX typing for React 19; owner-approved addition, see AD-012 |
| Development/build | Vite | Local development and static production build |
| Styling | Tailwind CSS | Responsive styling |
| Icons | Lucide | Interface iconography |
| Charts | Recharts | Forecast and wind visualizations |
| Server-state/query cache | TanStack Query | Request lifecycle, caching, refetch coordination |
| External-data validation | Zod | Runtime validation at provider boundaries |
| Local structured persistence | Not used in MVP | Weather responses are not persisted; no Dexie/IndexedDB forecast cache |
| Small preferences | LocalStorage | Non-sensitive user preferences only |
| Offline support | Service Worker with Workbox | Versioned application shell only; no weather-response caching |
| Unit/component tests | Vitest and React Testing Library | Domain and UI behavior validation |
| End-to-end tests | Playwright | Browser workflow validation |
| Lint/format | ESLint and Prettier | Static checks and consistent formatting |
| Package management/runtime | npm and Node.js LTS | Reproducible project tooling; exact supported Node LTS version to be pinned when implementation begins |
| Weather provider | Open-Meteo | Forecast and geocoding through provider adapter |
| Local/private serving | Caddy, Tailscale, Tailscale Serve | Serve static build on a private host and expose it to the private tailnet over HTTPS; no public ports |

## Deployment direction

- **Development:** Vite development server on the developer machine.
- **Private MVP:** build static assets and serve them with Caddy on the existing local host; access remotely through Tailscale Serve. Keep the host private and do not open public inbound ports.
- **Public deployment (later):** serve the same static build from a suitable public static host or web server. The specific host is deferred. Reassess domain, HTTPS, privacy, availability, provider terms, quotas and browser access before publication.

Vite is a build tool, not a hosting constraint. Its output is ordinary static web content. Moving the build output between compatible static hosts should not require migrating the frontend source.

## Runtime data and storage choices

- Remote forecast/geocoding data is treated as untrusted input and validated before use.
- TanStack Query owns in-memory request state and freshness coordination. Persistent caching through Dexie is optional until product behavior establishes what needs persistence; avoid two competing sources of truth.
- LocalStorage is limited to small, non-sensitive preferences. Do not store credentials, secrets, or sensitive personal data there.
- IndexedDB records should include provider/source, retrieval time, and the forecast time range so stale data is not mistaken for current data.
- A service worker may cache versioned application assets. Forecast caching and offline display rules require explicit freshness and stale-data UX; service-worker cache must not silently imply live conditions.

## Evidence and validation limits

TD-001 (captured 2026-12-04) reports successful unauthenticated forecast requests for Cork, Mont Blanc vicinity, and Mount Rainier vicinity. Each fixture contained 72 consecutive hourly timestamps, from `2026-12-04T16:00` through `2026-12-07T15:00` UTC, a series spanning 71 hours between endpoints. The tested wind speeds/directions at 10, 80, 120 and 180 m and 10 m gusts were present with zero nulls in those captures. Geocoding returned Cork coordinates and `Europe/Dublin`. An unsupported variable returned HTTP 400 with a readable error.

The CORS check is **partial**: a request observed `Access-Control-Allow-Origin: *`, but browser-enforced `fetch` behavior has not been tested. TD-001 does not establish exact rolling 72-hour coverage for arbitrary “now” times, all required variables across all relevant locations/hours, forecast accuracy, terrain-resolved accuracy, service guarantees, current commercial eligibility, or sustained performance. The capture explicitly identifies omitted relative humidity in two fixtures because it was not requested. Resolve browser CORS, exact rolling-window semantics, and full variable/unit/null validation in the browser integration and data contract work.

Performance figures in TD-001 are single curl observations (forecast times ranged from about 0.14 s to 2.62 s in the captured network). They are not benchmarks or proof of end-to-end UI targets. Do not convert them into a performance guarantee.

## Explicitly out of scope for this approved MVP stack

No substantial custom backend, database server, Redis, mandatory Docker deployment, paid service, or AI service is approved for the MVP. A backend may be considered after the frontend has been used and refined against real workflows, and only when observed requirements justify it.

## Deferred decisions

- Public hosting provider and domain.
- Exact Node.js LTS major/minor pin and dependency versions.
- Whether forecast data is persisted in IndexedDB and its retention/eviction policy.
- Cache freshness windows, stale-data limits, and refetch cadence.
- Exact service-worker caching policy and offline capabilities.
- Backend scope, hosting, identity, and data ownership, if later justified.
- Provider terms, quotas, attribution, and public-use suitability at time of publication.
