# DroneSafeFlight Architecture

**Version:** 1.1 — proposed  
**Status:** Proposed for review  
**Date:** 2026-12-04

## Reconciliation amendment — approved interpretations, proposed document revision

**Change status:** Owner-approved findings F-001–F-008 are controlling interpretations for this reconciliation. This amendment proposes document text for review; it does not approve the revised supporting documents or authorize implementation. The approved URS/SysRS/SRS requirement text and identifiers remain unchanged. The Phase 00 baseline ZIP remains controlling for those documents and for DECISIONS v1.3, STATUS, AGENTS and RTM v1.3 except where this dated amendment records an approved finding.

- **F-001 — stale data and adverse weather:** data validity and weather severity are independent findings. Stale input prevents windows and yields Insufficient data; known adverse findings remain visible with a stale warning. No window is generated.
- **F-002 — horizon:** 73 hourly samples represent 72 elapsed hourly intervals when both endpoints are included. Exclude expired intervals; never extend a window beyond validated coverage; verify requested rolling-horizon coverage separately.
- **F-003 — missing critical inputs:** missing critical data yields Insufficient data unless another valid input establishes Unfavourable. Preserve both findings.
- **F-004 — verification:** documentation changes require consistency, versioning and traceability checks. Software changes require the applicable automated tests, static checks and regression suite.
- **F-005 — performance:** five seconds is a recommended target, not a mandatory release threshold. Record cold and warm measurements and device, browser and network conditions.
- **F-006 — offline:** cache the application shell only; LocalStorage is for preferences; do not persist weather responses. Offline reload must say forecast unavailable. During a session retain last valid in-memory forecast on refresh failure, with retrieval time and age.
- **F-007 — document control:** preserve approved IDs; record revisions and cross references; distinguish approved baseline from proposed amendments.
- **F-008 — deployment gates:** Phase 05 authorizes private deployment of a verified release candidate. Phase 06 verifies the deployed artifact, HTTPS, private access and rollback. Phase 07 performs personal validation and user acceptance.

### Decisions and limits applied

The amendment also applies existing approved decisions D-002–D-015: assessment heights 10/80/120 m; 180 m information-only; Favourable and Pilot-review windows (minimum 2 slots); Ageing (>30 and <=120 min) imposes at least Caution; Stale (>120 min) is Insufficient; critical variables and WMO mapping per D-006/D-007; thresholds may only be tightened per D-008; 73-sample inclusive coverage per D-012; approved profile/device/deployment decisions remain as recorded. Exact wind boundaries use the expressions in `SAFETY_RULES.md`, not rounded m/s substitutes. Forecast persistence and runtime weather-response caching are excluded from MVP.

### Historical evidence limitation

`TECHNICAL_VALIDATION.md` / the original TD-001 report was not among the supplied files or the baseline ZIP. No historical report has been recreated or claimed as verified. `TECH_STACK.md` and the RTM retain only their existing secondary summary, explicitly marked as unverified source evidence.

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
| Infrastructure | TanStack Query integration, optional Dexie repository, LocalStorage preferences, service worker, clock/network access | Domain policy or silent safety conclusions |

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
    persistence/       # Dexie repositories and preference storage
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
8. Optional persistence stores validated normalized records through a repository port. On later reads, records retain retrieval and coverage metadata and are subject to explicit freshness rules.

## 6. Time, coverage, and freshness

- Store instants in UTC internally. Keep the selected location's IANA timezone as display context; format local time only at the presentation boundary.
- Do not infer a timezone from a display label or browser locale. Preserve provider timezone metadata and validate it where possible.
- Represent a forecast window with explicit `requestedAt`, `retrievedAt`, `start`, `end`, timezone, and sample timestamps. Define endpoint inclusivity explicitly.
- TD-001 verified 72 hourly samples at a captured request time, from 16:00 UTC on 2026-12-04 through 15:00 UTC on 2026-12-07. This is 72 timestamps spanning 71 elapsed hours. It does not yet prove an exact rolling 72-hour interval from arbitrary current time. Exact semantics and any interpolation/rounding behavior remain open pending validation.
- Reject or mark incomplete a series with missing, duplicate, out-of-order, or unexpected timestamps according to a reviewed data contract. Never silently fill gaps with invented observations.
- Cache freshness duration, refetch cadence, persistent retention, and maximum acceptable stale age are **not set here**. Decide them based on source update behavior and product/safety review; do not invent thresholds.
- Display retrieval time and stale/offline status whenever cached data is shown. Cached forecasts must never be labeled as current without meeting an approved freshness rule.
- Forecast variables are optional at the provider boundary until validated. The normalized model should distinguish unsupported, omitted, null, invalid, and present values. Do not treat missing values as zero.

## 7. Cache and offline proposal

TanStack Query is the primary in-memory request cache. Query keys should include provider, coordinates/location identity, requested time interval, timezone, and variable set so incompatible requests cannot collide. Avoid duplicating active server state in component state.

Dexie/IndexedDB may persist normalized forecast and geocoding records when offline review or reload persistence is required. LocalStorage is for small non-sensitive preferences only. Any persistence behavior must use a repository abstraction and version its stored schema.

Workbox/service worker may precache versioned static assets. Runtime caching of weather responses is deferred until freshness, stale display, and invalidation behavior are agreed. Offline behavior should distinguish: no network/no cache, no network/usable cached data, provider failure/usable cached data, and provider failure/no cached data. A successful shell load does not imply fresh weather data.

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

Partial data must be labeled and must not silently produce a complete assessment. Assessment behavior when required inputs are absent must be explicitly defined in the safety rules; proposed default is an unavailable/indeterminate result with the missing inputs listed, not a favorable result.

## 9. Security and privacy proposal

- Private MVP serves only on the local host and through Tailscale Serve; do not expose public ports.
- Treat API responses, geocoding text, and persisted records as untrusted input; validate shapes, lengths, numeric ranges, units, and timestamps before rendering or domain use.
- Do not place secrets or credentials in the client bundle, LocalStorage, IndexedDB, or service-worker cache.
- Keep stored information minimal. The MVP's local preferences and cached weather data should not include unnecessary personal identifiers.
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
- **G6 — Storage/offline decision:** define whether persistence is needed and approve freshness/retention/service-worker policy before enabling runtime forecast caching.
- **G7 — Private deployment:** review the static build served locally and private Tailscale access; confirm no public inbound ports are introduced.
- **G8 — Public release:** separate review of provider terms and quotas, privacy, domain/HTTPS, security configuration, monitoring/support expectations, and deployment target.

The actual test methods, coverage targets, and numeric performance or freshness thresholds belong in a reviewed test strategy and are intentionally not invented here.

## 12. Deferred decisions and risks

| Item | Status / risk | Resolution point |
|---|---|---|
| Browser-enforced CORS | Open; response-header observation is insufficient | First browser integration (G2) |
| Exact rolling 72-hour interval | Open; captured 72 samples span 71 elapsed hours | Data contract (G1) |
| Full required-variable validation | Open; captured requests did not request every field in every fixture | Data contract and fixture validation (G1/G3) |
| Forecast accuracy in complex terrain | Not validated by endpoint feasibility; model output may not represent local flight conditions | Practical MVP evaluation and safety review |
| Provider service terms/quotas/public eligibility | Capture proves only observed unauthenticated access and quota headers | Before public release |
| Freshness and stale limits | No thresholds approved; stale information could be misread | Test/safety strategy before cache UX is finalized |
| Offline/runtime cache behavior | Risks confusing cached forecast with current conditions | Decide at G6 |
| Need for IndexedDB/service worker | May add complexity without a demonstrated MVP need | Reassess after frontend use |
| Backend trigger and scope | Deliberately deferred until frontend workflows are refined | Post-MVP evidence and separate approval |
| Public host, domain, and operations | Not selected | Public deployment planning |

## 13. Related documents

- `TECH_STACK.md` — approved technology choices and TD-001 evidence summary.
- `TECHNICAL_VALIDATION.md` — source validation record (if maintained in the project documentation set).
- Future documents: `DATA_SOURCES.md`, `SAFETY_RULES.md`, `TEST_STRATEGY.md`, `TRACEABILITY_MATRIX.md`, and `IMPLEMENTATION_PLAN.md`.


## Reconciled MVP boundary (proposed v1.1)

Infrastructure owns request lifecycle and an in-memory last-valid forecast for the active session. Do not add Dexie, IndexedDB, persisted forecast snapshots, runtime weather response caching, a backend, or a second provider to MVP. LocalStorage stores the approved small preferences only. The service worker precaches the versioned app shell only; an offline reload must state that no forecast is available. The independent domain receives validated weather plus an explicit evaluation instant and never reads the system clock.

Apply D-012/F-002 coverage and D-004/F-001/F-003 freshness/severity semantics as recorded in `DECISIONS.md` and the proposed `DATA_SOURCES.md`. Stale validity and adverse severity are separate output dimensions so known adverse weather remains visible alongside Insufficient data. Candidate windows exclude expired, stale, incomplete and adverse slots and never exceed validated coverage.

The referenced dependent documents now exist in this package: `SAFETY_RULES.md`, `DATA_SOURCES.md`, `TEST_STRATEGY.md`, `TRACEABILITY_MATRIX.md`, `IMPLEMENTATION_PLAN.md`, `DECISIONS.md`, `STATUS.md`, and `AGENTS.md`. Their revisions remain proposed pending owner review.
