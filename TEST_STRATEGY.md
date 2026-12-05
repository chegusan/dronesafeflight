# DroneSafeFlight Test Strategy

**Document ID:** DSF-TS-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for review — not approved  
**Date:** 2026-12-05  
**Scope:** Frontend MVP verification and validation  
**Naming note:** Earlier planning material used “FlightWeather”; the current project name is DroneSafeFlight. Existing source requirement identifiers must be retained. No requirement IDs are renumbered by this document.

## Revision note

Review-1 fixes (reviews/p00-docs-review-1.md); DECISIONS.md v1.4 controls approved policy. This document remains Proposed v1.1 pending owner review.

## 1. Purpose and authority

This strategy defines how implementation will be verified against approved requirements and reviewed product decisions. It does not authorize implementation and records no implementation test as passed. The approved technology decisions are in `TECH_STACK.md`; `ARCHITECTURE.md`, `DATA_SOURCES.md`, and `SAFETY_RULES.md` currently present themselves as proposed documents. Their status remains Proposed v1.1 pending owner review; DECISIONS.md v1.4 controls policy until approval.

Approved requirements are URS.md FW-URS-001 v1.0, SysRS.md FW-SYSRS-001 v1.0, and SRS.md FW-SRS-001 v1.0. Requirement and test IDs are recorded in `TRACEABILITY_MATRIX.md`; TD-001 secondary summaries remain unverified source evidence and are not claimed as independently verified.

Testing validates specified behavior; it cannot establish that a forecast is accurate, that conditions are safe, or that a flight is legally authorized. DroneSafeFlight is decision support. The remote pilot remains responsible for operational decisions and applicable rules.

## 2. Objectives

- Verify every mandatory requirement against an identifiable test and objective acceptance result.
- Verify deterministic assessment behavior, exact threshold boundaries, units, time handling, missing data, freshness, and candidate-window formation.
- Verify provider, browser, persistence, offline, responsive-device, and private-deployment behavior at their real integration boundaries.
- Find regressions before release and retain evidence tied to the requirement and test IDs.
- Distinguish specification and test coverage from execution status; no test is “passed” without recorded execution evidence.

## 3. Verification levels and methods

Use the approved stack's Vitest, React Testing Library, and Playwright capabilities (see `TECH_STACK.md`). The exact test case IDs and detailed scenarios are in TRACEABILITY_MATRIX.md v1.4.

| Level / method | Scope | Typical evidence |
|---|---|---|
| Static checks | TypeScript typecheck, lint/format checks where configured, production build | Command, version, date, exit result, log or CI run |
| Unit | Pure domain rules, conversions, profile validation, timestamps, coverage, freshness, window selection | Test report and named cases/fixtures |
| Component | User-visible loading, error, partial, stale, offline, settings, and explanation states | RTL report and relevant accessible assertions |
| Integration | Provider adapter parsing/validation, query behavior, repository/cache behavior, service worker, browser fetch | Controlled fixtures plus real browser/network evidence as applicable |
| End-to-end | User workflows across location search/selection, forecast display, assessment, settings, recovery | Playwright report, browser/version, environment, traces/screenshots on failure |
| Manual platform/deployment | Android and desktop browsers; private remote Tailscale access; offline transitions | Checklist, device/OS/browser versions, build and deployment identity, timestamp, result |
| Regression | Previously passing mandatory and critical cases after a change | Full applicable suite/run ID and defect links |

Mocks and fixtures are appropriate for deterministic tests, but cannot replace the actual browser-origin API/CORS check, offline operation, target-platform checks, or remote Tailscale validation.

## 4. Data and environment strategy

- Use fixed, reviewable fixtures for valid, malformed, missing, null, unsupported, non-finite, unit-mismatched, duplicate, out-of-order, and incomplete provider data.
- Include exact boundary and just-below/just-above cases for every approved safety threshold. Test equivalent input in supported units and verify classification is unchanged.
- Exercise UTC and location IANA timezone display across daylight-saving transitions, including skipped/repeated local times. Validate against explicitly specified instants and expected local representations.
- Cover the complete forecast horizon: 73 hourly samples from floorHour(now) through floorHour(now)+72 h inclusive, spanning 72 elapsed hours; test missing/extra slots and expired periods per D-012.
- Test retrieval ages at 30 minutes, just over 30 minutes, 120 minutes, and just over 120 minutes. Stale means strictly greater than 120 minutes and cannot produce recommended windows. Ageing (>30 and <=120 minutes) imposes at least Caution with a retrieval-age reason (D-004).
- Separate deterministic fixture-based tests from live-provider checks. Record retrieval time, location, request fields, units, app origin, browser, and observed response/error for live checks. Do not rely on mutable live forecasts for repeatable unit tests.
- Keep test data free of secrets and unnecessary precise personal location. Use explicit permission-state simulation for geolocation tests; verify real permission UX in manual browser checks.

## 5. Required behavioral coverage

Translate every mandatory requirement into individually identified test cases using the approved SRS and critical-variable definition in DECISIONS.md D-006. At minimum, the current project documents call for test coverage of:

- Weather field normalization, provenance, units, timestamps, and array alignment (`DS-AC-001`–`004` in proposed `DATA_SOURCES.md`).
- Location selection, permission-based device geolocation, invalid coordinates, ambiguity handling, and timezone metadata (`DS-AC-005`).
- Manufacturer facts versus user profile limits; no inferred altitude gust rating, waterproofing, or flight authorization (`DS-AC-006`, proposed safety rules).
- Recent, ageing, and stale age boundaries; invalid refresh preserving last valid cache; visible source/age for cached data (`DS-AC-007`–`008`).
- Configurable conservative thresholds and exact boundaries; equivalent-unit behavior; critical missing data; known adverse condition precedence; unknown altitude gusts forcing at least Caution; no invented values; invalid profiles/configuration; candidate-window gap and expiry rules.
- Optional daylight filtering enabled by default, disabled behavior, invalid sunrise/sunset or timezone behavior, and DST/local-date handling.
- Clear unavailable/error states for no network, provider failure, invalid response, partial data, empty geocoding results, storage failure, and unavailable offline cache.
- Privacy/security behavior: no secrets in browser storage/bundle, minimal location retention, safe rendering of external text, and private deployment without public inbound ports.
- Explicitly defined MVP behavior only. SHOULD items are tracked and reported separately; FUTURE items do not become release obligations unless approved into scope. SRS-NF-008 is a recommended five-second target; record cold/warm results and device, OS, browser and network conditions, with deviations for owner disposition.
- UI status/chart distinctions use text, icon/shape, or accessible names in addition to colour; include colour-independence and accessible label checks (SRS-UI-004).

These coverage topics are linked to approved URS/SysRS/SRS IDs in TRACEABILITY_MATRIX.md v1.4. Supporting-document rules remain proposed pending owner review.

## 6. Release gates

All gates are required for a release decision. A gate marked “not evidenced” is not considered passed.

| Gate | Release requirement |
|---|---|
| G1 — Requirements traceability | 100% of mandatory requirements individually mapped to verification cases; no unresolved mandatory requirement gaps. Bidirectional links checked from requirement to test and test to requirement; source is TRACEABILITY_MATRIX.md v1.4. |
| G2 — Safety and boundaries | All approved safety rules, threshold boundaries, missing/invalid/stale data rules, altitude-gust policy, window rules, and daylight behavior tested. Any newly discovered safety-policy conflict is dispositioned by the owner before affected behavior is released. |
| G3 — Acceptance and critical tests | 100% of critical test cases and mandatory acceptance tests pass with recorded evidence. Critical means a test verifies a SYS-SAF-* requirement or SR-* safety rule, plus DSF-TC-NF-001; 24 tests are marked ★ under D-015 in TRACEABILITY_MATRIX.md v1.4. |
| G4 — Defects | Zero unresolved critical- or high-severity defects. Lower-severity defects are assessed and dispositioned in the release record. |
| G5 — Browser API/CORS | Open-Meteo calls validated through actual browser `fetch` from the intended app origin. A response header observed using a command-line client is not sufficient. Record origin, browser, date, request, and result. |
| G6 — Offline | Verify app-shell-only precache, preferences-only LocalStorage, no weather-response persistence/runtime cache, explicit no-forecast message on offline reload, and in-session last-valid forecast retention with age/provenance on refresh failure (D-011, F-006). |
| G7 — Platforms | Manually validate supported Android and desktop browser/device combinations. Record exact versions and results; do not infer platform support from unit tests. |
| G8 — Private access | Verify the release build through the intended private Tailscale access path, including HTTPS and reachability without opening public inbound ports. |
| G9 — Build and regression | Typecheck, production build, and the complete applicable regression suite pass on the release candidate. Record tool/runtime versions and artifact identity. |
| G10 — Evidence and disposition | Test evidence, defect dispositions, known limitations, source-document versions, and release decision are linked and reviewable. No implementation result is inferred from this strategy or TD-001. |

Code coverage is a supporting quality metric. It does not replace requirement mapping, boundary tests, actual integration checks, or evidence that critical and mandatory cases passed.

## 7. Test execution and change control

For every documentation-only change, check source precedence, unchanged approved IDs/text, version and status history, internal references, bidirectional traceability, and consistency across decisions, status, plan, safety, data, architecture and RTM. Report documentation review only; do not claim software tests ran. Software changes require the applicable automated tests, static checks and regression suite with execution evidence. Phases 01 and 02 require independent cross-vendor review under AGENTS.md. For each development increment, identify in-scope requirement IDs; preserve approved identifiers; execute linked tests; record evidence and defects; update RTM links in both directions.

Record each test as **Not Run** until executed. Use **Pass**, **Fail**, **Blocked**, or **Not Applicable** only with an execution record or an explicit reviewed disposition. Keep implementation status separate from verification status. TD-001 is external technical feasibility evidence, not an implementation test run or release-gate result.

## 8. Required execution record

For each run, capture: test ID and version; linked source requirement/rule IDs; date/time (UTC); app commit/build identity; test level and procedure; environment, device, OS, browser and versions; fixture or provider/request details; expected result; actual result; Pass/Fail/Blocked; defect ID; evidence link; executor/reviewer where recorded. Preserve failed-run evidence and rerun history rather than overwriting it.

## 9. Remaining evidence and approval gates

1. Owner review of proposed supporting documents and Phase 00 sign-off remain required before Phase 01 authorization.
2. Complete browser-origin CORS check as the first Phase 01 task; failure stops Phase 01.
3. Validate provider field support/nullability, terms, and attribution as phase evidence.
4. Apply the approved critical-variable, rolling-coverage, Ageing, WMO, threshold, altitude-window, and stale policies in D-002–D-012 and F-001–F-008.
5. TD-001 secondary summaries remain unverified source evidence.
6. Before any future public deployment, confirm provider attribution, terms, quotas, intended-use eligibility, privacy, and deployment controls.

## 10. References and status

- `TECH_STACK.md` — Approved, v1.0.
- `ARCHITECTURE.md` — Proposed for review, v1.1.
- `DATA_SOURCES.md` — Proposed for sign-off, v1.1.
- `SAFETY_RULES.md` — Proposed for sign-off, v1.1.
- `TRACEABILITY_MATRIX.md` — DSF-RTM-001, Proposed v1.4.
- Approved URS.md, SysRS.md and SRS.md — v1.0.
- TD-001 summary — historical evidence is unverified and is not an implementation test run or release-gate result.
