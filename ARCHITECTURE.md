# DroneSafeFlight Architecture

**Version:** 1.1 — proposed  
**Status:** Proposed for review  
**Date:** 2026-12-05

## Revision note

Review-1 fixes (reviews/p00-docs-review-1.md); DECISIONS.md v1.4 controls approved policy. This document remains Proposed v1.1 pending owner review.

## 1. Purpose and decision status

This document proposes a frontend-first architecture for DroneSafeFlight. The approved technology stack is recorded in `TECH_STACK.md`; the layer boundaries, module layout, cache policy, and gates below are architectural proposals and require review. The design supports a private static MVP first, frontend refinement based on real use, and public deployment as a later decision. It does not authorize or describe implementation work.

## 2. Architectural principles

1. Keep the MVP as a client application with no substantial custom backend.
2. Keep weather-provider details outside the domain and UI through adapters.
3. Keep assessment rules as deterministic, side-effect-free TypeScript domain logic.
4. Validate every external payload at its boundary and represent unavailable/invalid data explicitly.
5. Treat freshness and time range as visible data, not assumptions.
6. Build one static frontend artifact for private and future public hosting.
7. Introduce infrastructure only when observed frontend use demonstrates a need.

## 3. Proposed logical boundaries

| Boundary | Responsibilities | Must not own |
|---|---|---|
| Presentation | Dashboard, forecast, wind views, location selection, settings; loading/error/stale/partial states | Provider URL construction, domain thresholds, raw storage APIs |
| Application/use cases | Coordinate workflows: search location, load forecast, select profile, request assessment; map results to view models | HTTP details, React rendering, persistence implementation |
| Domain | Location, forecast values and units, drone/profile concepts, assessment inputs/results, deterministic rules | React, browser APIs, provider schemas, network or storage side effects |
| Provider adapters | Open-Meteo geocoding/forecast calls, query construction, response parsing and Zod validation, provider error translation | UI decisions or safety-rule evaluation |
| Infrastructure | TanStack Query in-memory request state, LocalStorage preferences, app-shell service worker, clock/network access | Domain policy or silent safety conclusions |

### Dependency direction

`Presentation → Application → Domain`
`Application → adapter interfaces ← Provider and persistence adapters`

The domain remains independent. Infrastructure and provider adapters implement narrow interfaces consumed by application use cases. UI components do not call Open-Meteo directly.

## 4. Proposed module structure

```text
src/
  app/                 # app bootstrap, routes/views, global providers
  features/
    locations/         # location search and selection UI/use cases
    forecast/          # forecast UI, query hooks, forecast use cases
    wind/              # wind views and chart presentation
    assessment/        # assessment UI and application orchestration
    settings/          # preferences UI/use cases
  domain/
    location/          # location value types and invariants
    weather/           # normalized forecast types, units, time ranges
    drone/             # profiles and capability types
    assessment/        # pure assessment rules and result types
  ports/               # provider, repository, clock interfaces
  adapters/
    openmeteo/         # API client, schemas, mapping, error translation
    persistence/       # preference storage
  infrastructure/
    query/             # TanStack Query setup and query key conventions
    offline/           # Workbox/service-worker setup and policy
  shared/
    components/        # reusable presentation primitives
    validation/        # shared low-level schemas where appropriate
    time/              # shared time utilities that do not encode policy
```

This is a proposed starting map, not a requirement to create every directory in the first increment. Add modules only with corresponding behavior.

## 5. Data flow

1. A user searches or selects a location in the presentation layer.
2. An application use case invokes the geocoding port.
3. The Open-Meteo adapter sends the request, validates its response with Zod, maps provider fields and units into normalized domain-facing data, and translates transport/provider errors into typed outcomes.
4. The user selects a location and requests a forecast. Application logic invokes the forecast port with explicit coordinates, required variables, timezone policy, and requested time interval.
5. TanStack Query coordinates in-memory request state and deduplication. The adapter returns validated normalized data with source, retrieval timestamp, timezone, units, and coverage metadata.
6. The application layer supplies normalized forecast data to presentation and, when needed, to pure domain assessment functions.
7. The domain returns a result with its inputs/context and explanatory reasons. It does not fetch data, read the clock, or access browser storage.
8. Persist preferences only in LocalStorage; weather responses are not persisted (D-011).

## 6. Time, coverage, and freshness

- Store instants in UTC internally. Keep the selected location's IANA timezone as display context; format local time only at the presentation boundary.
- Do not infer a timezone from a display label or browser locale. Preserve provider timezone metadata and validate it where possible.
- Represent a forecast window with explicit `requestedAt`, `retrievedAt`, `start`, `end`, timezone, and sample timestamps. Coverage endpoints follow D-012.
- Coverage is 73 hourly timestamps from `floorHour(now)` through `floorHour(now) + 72 h`, inclusive, spanning 72 elapsed hours (D-012). Missing slots are incomplete coverage; extra samples are ignored; expired slots where `t + 1 h <= now` never form windows. The domain receives `now` as an argument.
- Reject or mark incomplete a series with missing, duplicate, out-of-order, or unexpected timestamps according to a reviewed data contract. Never silently fill gaps with invented observations.
- Age <=30 minutes is Recent; >30 to <=120 minutes is Ageing and imposes at least Caution; >120 minutes is Stale and produces no windows. A stale slot with known Unfavourable finding is Unfavourable with stale warning; otherwise it is Insufficient data (D-004, F-001, AD-005 pending owner review).
- Display retrieval time and stale/offline status whenever cached data is shown. Cached forecasts must never be labeled as current without meeting an approved freshness rule.
- Forecast variables are optional at the provider boundary until validated. The normalized model should distinguish unsupported, omitted, null, invalid, and present values. Do not treat missing values as zero.

## 7. Cache and offline proposal

TanStack Query is the primary in-memory request cache. Query keys should include provider, coordinates/location identity, requested time interval, timezone, and variable set so incompatible requests cannot collide. Avoid duplicating active server state in component state.

Weather responses are not persisted. LocalStorage stores preferences only: last selected location, active profile, display units, and daylight-filter setting (D-011).

Workbox/service worker may precache versioned static assets. Do not use runtime caching for weather responses. The service worker precaches the versioned app shell only. Offline reload with no data states “Offline — no forecast available.” On refresh failure during a session, retain the last valid in-memory forecast with retrieval time and age (D-011, F-006). A successful shell load does not imply fresh weather data.

## 8. Failure and partial-data states

Use explicit states that the UI can explain:

- geocoding has no match or ambiguous matches;
- request rejected or malformed by provider;
- network unavailable, timeout, or provider unavailable;
- browser CORS failure (to be validated during integration);
- response schema or units are unsupported;
- some required variables are absent/null/invalid;
- forecast window is incomplete or timestamps do not meet the accepted contract;
- cached data is available but stale/age cannot be established;
- storage unavailable or quota/write failure;
- service worker unavailable or update failure.

Partial data must be labeled and must not silently produce a complete assessment. Missing/invalid critical inputs yield Insufficient data unless a valid input establishes Unfavourable; report both findings (D-006, F-003).

## 9. Security and privacy proposal

- Private MVP serves only on the local host and through Tailscale Serve; do not expose public ports.
- Treat API responses, geocoding text, and persisted records as untrusted input; validate shapes, lengths, numeric ranges, units, and timestamps before rendering or domain use.
- Do not place secrets or credentials in the client bundle, LocalStorage, or service-worker cache.
- Keep stored information minimal. LocalStorage contains approved preferences only (D-011).
- Use HTTPS for remote private access via Tailscale Serve. Reassess transport, headers, deployment configuration, dependency/update practices, and privacy notices before public release.
- Browser CORS is not resolved by the captured header check; verify actual browser fetch behavior. Do not introduce a proxy/backend solely by assumption. If browser access fails, evaluate compliant alternatives as a separate decision.
- This software's forecast/assessment output is decision support, not evidence that conditions are safe or a substitute for pilot judgment or applicable rules. Detailed warnings and operational policy belong in the future safety requirements.

## 10. Deployment and migration path

1. **Frontend MVP:** Vite development; static build served locally by Caddy and privately reached through Tailscale Serve.
2. **Real-world refinement:** use the frontend in representative workflows; refine screens, data needs, failure handling, and assessment inputs before deciding backend requirements.
3. **Public static deployment:** serve the same built assets from a selected public static host or web server. Reassess provider terms, quotas, browser access, privacy, availability, domain, and operational security.
4. **Backend only when justified:** introduce a narrow backend behind an application port if a demonstrated need arises (for example protected credentials, shared accounts/data, centralized policies, or reliable server-side aggregation). Keep the domain and frontend-facing application contracts stable where practical; move provider access or persistence behind server adapters only when needed. Any backend architecture, identity model, database, hosting, and migration plan require separate approval.

No framework migration is required merely to change static hosting from private to public. Future server-side rendering or a different framework would be a separate product/architecture decision, not an assumed deployment step.

## 11. Acceptance gates for implementation planning

These are proposed gates; no implementation or test results are claimed by this document.

- **G1 — Contract:** agree required variables, units, nullability, timestamp cadence, and precise rolling-window semantics.
- **G2 — Browser feasibility:** run an actual browser-origin `fetch` to the intended Open-Meteo endpoints and record CORS behavior.
- **G3 — Boundary validation:** demonstrate schema rejection/mapping for malformed, missing, null, unsupported, and valid response fields using fixtures; preserve typed errors.
- **G4 — Time correctness:** verify UTC storage, location-zone display, daylight-saving transitions, and coverage/inclusivity against the approved contract.
- **G5 — Failure UX:** review loading, no results, network/provider failure, partial data, stale cache, and offline states; ensure unavailable inputs cannot appear favorable.
- **G6 — Storage/offline:** verify app-shell-only precache, preferences-only LocalStorage, no weather persistence/runtime cache, and in-session last-valid forecast behavior under D-011.
- **G7 — Private deployment:** review the static build served locally and private Tailscale access; confirm no public inbound ports are introduced.
- **G8 — Public release:** separate review of provider terms and quotas, privacy, domain/HTTPS, security configuration, monitoring/support expectations, and deployment target.

The actual test methods, coverage targets, and numeric performance or freshness thresholds belong in a reviewed test strategy and are intentionally not invented here.

## 12. Deferred decisions and risks

| Item | Status / risk | Resolution point |
|---|---|---|
| Browser-enforced CORS | Requires actual browser-origin validation; response-header observation is insufficient | First browser integration (G2) |
| Exact rolling 72-hour interval | 73 inclusive hourly samples span 72 elapsed hours (D-012) | Implement and verify in Phase 01 |
| Full required-variable validation | Provider support/nullability requires field-by-field fixture validation | Data contract and fixture validation (G1/G3) |
| Forecast accuracy in complex terrain | Not validated by endpoint feasibility; model output may not represent local flight conditions | Practical MVP evaluation and safety review |
| Provider service terms/quotas/public eligibility | Capture proves only observed unauthenticated access and quota headers | Before public release |
| Freshness and stale limits | D-004 sets Recent/Ageing/Stale boundaries and effects | Apply in data contract and assessment |
| Offline/runtime cache behavior | App shell only; no weather-response persistence or runtime caching (D-011) | Implement and verify in Phase 04 |
| Need for IndexedDB/service worker | No IndexedDB weather persistence; app shell precache only (D-011) | Phase 04 |
| Backend trigger and scope | Deliberately deferred until frontend workflows are refined | Post-MVP evidence and separate approval |
| Public host, domain, and operations | Not selected | Public deployment planning |

## 13. Related documents

- `TECH_STACK.md` — approved technology choices and TD-001 evidence summary.
- Related project documents: `DATA_SOURCES.md`, `SAFETY_RULES.md`, `TEST_STRATEGY.md`, `TRACEABILITY_MATRIX.md`, `IMPLEMENTATION_PLAN.md`, `DECISIONS.md`, `STATUS.md`, and `AGENTS.md`.
