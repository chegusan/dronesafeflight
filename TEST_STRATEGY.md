# DroneSafeFlight Test Strategy

**Document ID:** DSF-TS-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for review — not approved  
**Date:** 2026-12-04  
**Scope:** Frontend MVP verification and validation  
**Naming note:** Earlier planning material used “FlightWeather”; the current project name is DroneSafeFlight. Existing source requirement identifiers must be retained. No requirement IDs are renumbered by this document.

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

## 1. Purpose and authority

This strategy defines how implementation will be verified against approved requirements and reviewed product decisions. It does not authorize implementation and records no implementation test as passed. The approved technology decisions are in `TECH_STACK.md`; `ARCHITECTURE.md`, `DATA_SOURCES.md`, and `SAFETY_RULES.md` currently present themselves as proposed documents. Their status must be resolved through project review before their proposed rules are treated as approved requirements.

The approved URS, SysRS, SRS, original TEST_STRATEGY, and TD-001 report were not present in the workspace when this revision was prepared. Accordingly, the release gates below preserve the decisions in the referenced planning conversation, but requirement-level test selection, identifiers, priorities, and exact TD-001 evidence must be reconciled against the originals before this strategy is approved. See `TRACEABILITY_MATRIX.md` for the source register and provisional mappings.

Testing validates specified behavior; it cannot establish that a forecast is accurate, that conditions are safe, or that a flight is legally authorized. DroneSafeFlight is decision support. The remote pilot remains responsible for operational decisions and applicable rules.

## 2. Objectives

- Verify every mandatory requirement against an identifiable test and objective acceptance result.
- Verify deterministic assessment behavior, exact threshold boundaries, units, time handling, missing data, freshness, and candidate-window formation.
- Verify provider, browser, persistence, offline, responsive-device, and private-deployment behavior at their real integration boundaries.
- Find regressions before release and retain evidence tied to the requirement and test IDs.
- Distinguish specification and test coverage from execution status; no test is “passed” without recorded execution evidence.

## 3. Verification levels and methods

Use the approved stack's Vitest, React Testing Library, and Playwright capabilities (see `TECH_STACK.md`). The exact test case IDs and detailed scenarios belong in the traceability matrix after source requirements are available.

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
- Cover the complete forecast horizon policy: exactly 72 hours as defined by the signed contract, interval endpoints, hourly sample gaps, expired periods, and data beyond the supported window. The existing captured 72 hourly samples span 71 elapsed hours and do not prove an exact rolling 72-hour interval.
- Test retrieval ages at 30 minutes, just over 30 minutes, 120 minutes, and just over 120 minutes. Stale means strictly greater than 120 minutes and cannot produce recommended windows. Ageing status policy remains unresolved in `SAFETY_RULES.md`; tests must assert only approved behavior once settled.
- Separate deterministic fixture-based tests from live-provider checks. Record retrieval time, location, request fields, units, app origin, browser, and observed response/error for live checks. Do not rely on mutable live forecasts for repeatable unit tests.
- Keep test data free of secrets and unnecessary precise personal location. Use explicit permission-state simulation for geolocation tests; verify real permission UX in manual browser checks.

## 5. Required behavioral coverage

Once the source SRS and critical-variable definition are available, translate every mandatory requirement into one or more individually identified test cases. At minimum, the current project documents call for test coverage of:

- Weather field normalization, provenance, units, timestamps, and array alignment (`DS-AC-001`–`004` in proposed `DATA_SOURCES.md`).
- Location selection, permission-based device geolocation, invalid coordinates, ambiguity handling, and timezone metadata (`DS-AC-005`).
- Manufacturer facts versus user profile limits; no inferred altitude gust rating, waterproofing, or flight authorization (`DS-AC-006`, proposed safety rules).
- Recent, ageing, and stale age boundaries; invalid refresh preserving last valid cache; visible source/age for cached data (`DS-AC-007`–`008`).
- Configurable conservative thresholds and exact boundaries; equivalent-unit behavior; critical missing data; known adverse condition precedence; unknown altitude gusts forcing at least Caution; no invented values; invalid profiles/configuration; candidate-window gap and expiry rules.
- Optional daylight filtering enabled by default, disabled behavior, invalid sunrise/sunset or timezone behavior, and DST/local-date handling.
- Clear unavailable/error states for no network, provider failure, invalid response, partial data, empty geocoding results, storage failure, and unavailable offline cache.
- Privacy/security behavior: no secrets in browser storage/bundle, minimal location retention, safe rendering of external text, and private deployment without public inbound ports.
- Explicitly defined MVP behavior only. SHOULD items are tracked and reported separately; FUTURE items do not become release obligations unless approved into scope.

These are coverage topics, not a substitute for exact approved URS/SysRS/SRS IDs. Proposed acceptance IDs above are quoted exactly where present in the available files and retain their proposed status.

## 6. Release gates

All gates are required for a release decision. A gate marked “not evidenced” is not considered passed.

| Gate | Release requirement |
|---|---|
| G1 — Requirements traceability | 100% of mandatory requirements individually mapped to verification cases; no unresolved mandatory requirement gaps. Bidirectional links checked from requirement to test and test to requirement. |
| G2 — Safety and boundaries | All approved safety rules, threshold boundaries, missing/invalid/stale data rules, altitude-gust policy, window rules, and daylight behavior tested. Open safety-policy decisions resolved or explicitly accepted with owner/rationale before affected behavior is released. |
| G3 — Acceptance and critical tests | 100% of critical test cases and mandatory acceptance tests pass with recorded evidence. |
| G4 — Defects | Zero unresolved critical- or high-severity defects. Lower-severity defects are assessed and dispositioned in the release record. |
| G5 — Browser API/CORS | Open-Meteo calls validated through actual browser `fetch` from the intended app origin. A response header observed using a command-line client is not sufficient. Record origin, browser, date, request, and result. |
| G6 — Offline | Verify shell startup and each approved offline data case, including no-cache and usable-cache paths, age/provenance display, and recovery after connectivity returns. A service-worker shell cache alone does not establish offline forecast behavior. |
| G7 — Platforms | Manually validate supported Android and desktop browser/device combinations. Record exact versions and results; do not infer platform support from unit tests. |
| G8 — Private access | Verify the release build through the intended private Tailscale access path, including HTTPS and reachability without opening public inbound ports. |
| G9 — Build and regression | Typecheck, production build, and the complete applicable regression suite pass on the release candidate. Record tool/runtime versions and artifact identity. |
| G10 — Evidence and disposition | Test evidence, defect dispositions, known limitations, source-document versions, and release decision are linked and reviewable. No implementation result is inferred from this strategy or TD-001. |

Code coverage is a supporting quality metric. It does not replace requirement mapping, boundary tests, actual integration checks, or evidence that critical and mandatory cases passed.

## 7. Test execution and change control

For each development increment: identify the in-scope requirement IDs; preserve approved identifiers; implement only approved scope; execute linked tests; run relevant regression tests; record result, evidence, environment, and defects; update both directions of the RTM; review orphan tests and unverified requirements. Changes to requirements, safety rules, data contracts, or architecture require impact analysis across linked tests and evidence.

Record each test as **Not Run** until executed. Use **Pass**, **Fail**, **Blocked**, or **Not Applicable** only with an execution record or an explicit reviewed disposition. Keep implementation status separate from verification status. TD-001 is external technical feasibility evidence, not an implementation test run or release-gate result.

## 8. Required execution record

For each run, capture: test ID and version; linked source requirement/rule IDs; date/time (UTC); app commit/build identity; test level and procedure; environment, device, OS, browser and versions; fixture or provider/request details; expected result; actual result; Pass/Fail/Blocked; defect ID; evidence link; executor/reviewer where recorded. Preserve failed-run evidence and rerun history rather than overwriting it.

## 9. Open decisions and blockers to approval

1. Supply and reconcile approved URS, SysRS, and SRS; define exact requirement IDs, priority classes, criticality, and mandatory acceptance cases.
2. Resolve or formally disposition proposed status of architecture, data-source, and safety-rule documents before treating their proposed acceptance criteria as binding.
3. Sign off critical-variable list, exact rolling 72-hour interval and endpoint policy, provider buffer behavior, and completeness criteria.
4. Decide how the Ageing band (>30 to <=120 minutes) affects assessment status.
5. Approve WMO thunderstorm/condition-code mapping and treatment of unmapped critical phenomena.
6. Approve configurable-threshold bounds and any permitted profile modifications; resolve proposed contradictions between “configurable” and “must not relax defaults.”
7. Resolve altitude gust caution's impact on candidate window presentation and ensure no window is described as safe/approved.
8. Reconcile the 120-minute stale decision with `ARCHITECTURE.md`'s unset freshness statement.
9. Obtain the original TD-001 report/evidence to preserve exact case IDs, capture details, and 11 PASS / 1 PARTIAL evidence. Available `DATA_SOURCES.md` and `TECH_STACK.md` summarize this result and identify browser-enforced CORS as partial; this is not independently verified here.
10. Before public deployment, confirm provider attribution, terms, quotas, intended-use eligibility, privacy, and deployment controls.

## 10. References and status

- `TECH_STACK.md` — available, Approved, v1.0.
- `ARCHITECTURE.md` — available, Proposed for review, v1.0.
- `DATA_SOURCES.md` — available, Proposed for sign-off, v1.0.
- `SAFETY_RULES.md` — available, Proposed for sign-off, v1.0.
- Approved URS, SysRS, SRS — not available in the workspace at revision time.
- Original `TEST_STRATEGY.md` — not available; this is the proposed v1.0 review draft based on the referenced chat decision and available project documents.
- Original TD-001 / `TECHNICAL_VALIDATION.md` — not available; secondary descriptions are retained as summaries with their limitations.



## Reconciled additions for F-004/F-005/F-006 (proposed v1.1)

### Documentation change verification

For every documentation-only change, check source precedence, unchanged approved IDs/text, version and status history, internal file references, requirement-to-test and test-to-requirement links, and consistency across decisions, status, plan, safety, data, architecture and RTM. Report the checks as documentation review; never report software tests as run. Software changes require the applicable automated tests, static checks (typecheck/lint/build where configured) and regression suite, with execution evidence. Phases 01 and 02 also require independent cross-vendor review under `AGENTS.md`.

### Performance (SRS-NF-008 / DSF-TC-NF-006)

Five seconds is a SHOULD/recommended target, not a mandatory release threshold. Record cold and warm load measurements separately, with device, OS, browser/version, network conditions, app/build identity, measurement method and result. Report deviations for owner disposition; do not make a release failure solely from missing the recommended target.

### Colour-independent UI (SRS-UI-004)

Verify each status and key chart distinction through text, icon/shape, or accessible name in addition to colour. Check representative colour-vision simulation or equivalent contrast review and keyboard/screen-reader labels. A colour-only distinction fails the UI check.

### Offline and release stages

Offline acceptance is app-shell cache only, preferences in LocalStorage, no persisted weather responses, explicit no-forecast message on offline reload, and in-session last-valid forecast retention with visible age/provenance on refresh failure. Phase 05 verifies the candidate before private deployment; Phase 06 verifies the deployed artifact, HTTPS, tailnet-only access and rollback; Phase 07 is owner validation.

F-001–F-008 resolve the corresponding formerly open strategy questions. URS, SysRS and SRS are present in the controlling baseline; exact traceability is in RTM v1.3 plus proposed reconciliation v1.4. The original TD-001 report remains absent and is not independently verified.
