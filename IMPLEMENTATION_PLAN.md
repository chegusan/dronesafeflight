# DroneSafeFlight Implementation Plan

**Document ID:** DSF-IP-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for approval  
**Date:** 2026-12-04  
**Language:** English  
**Planning estimate:** 16–29 hours, excluding Phase 07 personal validation (1–2 weeks)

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

## 1. Purpose, authority, and status

This plan is the proposed execution sequence for the frontend-first DroneSafeFlight MVP. It is not approval to begin implementation. Approval of this plan does not approve any proposed source document or resolve its open decisions. `TECH_STACK.md` v1.0 is the only inspected technical baseline marked Approved. `ARCHITECTURE.md` v1.0 is Proposed for review; `DATA_SOURCES.md` (DSF-DSS-001 v1.0), `SAFETY_RULES.md` (DSF-SAR-001 v1.0), `TEST_STRATEGY.md` (DSF-TS-001 v1.0), and `TRACEABILITY_MATRIX.md` (DSF-RTM-001 v1.0) are proposals, not approved requirements. The approved URS, SysRS, and SRS are supplied in the controlling Phase 00 ZIP; the original TD-001 report is not supplied.

Requirement links below therefore quote exact IDs available in the proposed data, safety, and traceability documents. They are provisional references, not verified mappings to approved URS/SysRS/SRS. Do not invent missing IDs or claim complete requirements traceability. The exact test IDs in DSF-RTM-001 are also proposed and remain Not Run. Any phase affected by unresolved safety or data-contract policy must stop at its gate pending human disposition.

## 2. Scope and constraints

### Included MVP direction

- React + TypeScript + Vite frontend, using the approved stack in `TECH_STACK.md`: Tailwind CSS, Lucide, Recharts, TanStack Query, Zod, in-memory forecast state, LocalStorage for preferences only, Workbox app-shell-only service worker, Vitest/React Testing Library, Playwright, ESLint/Prettier, npm and Node.js LTS.
- Open-Meteo forecast and geocoding through a provider adapter; browser-origin CORS must be verified before depending on live calls.
- Deterministic, conservative weather assessment and candidate periods with visible limitations.
- Exact requested rolling 72-hour coverage, stored/compared in UTC, displayed in the selected location's IANA timezone with DST correctness. The precise endpoint/buffer semantics must be approved and evidenced; 72 hourly samples spanning 71 elapsed hours do not establish an exact rolling 72 hours.
- Stale means retrieval age strictly greater than 120 minutes. Stale data cannot generate recommended windows. Show retrieval time and age. Ageing is >30 and <=120 minutes and its assessment effect remains unresolved; do not treat it as Recent without approval.
- Unknown altitude-specific gusts impose at least Caution. Never extrapolate gusts by altitude or describe a period as safe/approved. Caution windows require pilot review.
- Optional daylight filter enabled by default; disabling it affects candidate-period selection only, not weather classification or legal status.
- No legal authorization or guarantee of safety; pilot judgment, aircraft instructions, current conditions, site hazards, and applicable rules remain the pilot's responsibility.
- Minimal local data, no secrets in the client or browser storage, user-initiated geolocation only, and no unnecessary retention of precise device location.
- Local static build served on localhost by Caddy and privately accessed through Tailscale Serve over HTTPS. No public inbound ports.

### Explicitly excluded from MVP

No backend, public hosting/deployment, public ports, radar, GNSS tracking, battery model, airspace/legal authorization, accounts, shared data, paid/AI service, or speculative future modules. No module is added without an approved in-scope behavior. Public deployment and any later backend require separate approval and review.

## 3. Source register and traceability convention

| Source | Exact identity and status found | Plan use / limitation |
|---|---|---|
| URS | Not available; ID/version/status unknown | No mappings can be made. Obtain approved original. |
| SysRS | Not available; ID/version/status unknown | No mappings can be made. Obtain approved original. |
| SRS | Not available; ID/version/status unknown | No exact software requirement, priority, criticality, or acceptance IDs can be mapped. Obtain approved original. |
| `TECH_STACK.md` | v1.0, Approved, 2026-12-04 | Authoritative technology choices and deployment direction; not proof of integration. |
| `ARCHITECTURE.md` | v1.0, Proposed for review | Candidate boundaries/modules and gates G1–G8 only, pending approval. |
| `DATA_SOURCES.md` | DSF-DSS-001 v1.0, Proposed for sign-off | Exact DS-AC-001–009 references are provisional. |
| `SAFETY_RULES.md` | DSF-SAR-001 v1.0, Proposed for sign-off | Exact SR-* references are provisional; resolve listed issues before affected behavior. |
| `TEST_STRATEGY.md` | DSF-TS-001 v1.0, Proposed for review | Gates G1–G10 and verification methods are proposed. |
| `TRACEABILITY_MATRIX.md` | DSF-RTM-001 v1.0, Proposed for review | Exact proposed DSF-TC-* IDs can be referenced; all are Not Run. |
| TD-001 | Raw report/attachment unavailable; secondary summary only | Summary says 11 PASS / 1 PARTIAL; browser CORS remains unverified. Not implementation evidence. |

When originals arrive, preserve their exact IDs and wording; reconcile these provisional links and update DSF-RTM-001 before implementation approval. Do not assign new URS/SysRS/SRS IDs in this plan.

## 4. Phase overview

| Phase | Name | Estimate | Dependencies |
|---|---|---:|---|
| 00 | Foundation | 1–2 h | Human approval of this plan and required source/gap disposition |
| 01 | Weather data integration | 3–5 h | 00; approved data contract and browser CORS feasibility |
| 02 | Domain and assessment | 3–5 h | 01; approved safety-policy decisions and exact requirements |
| 03 | Frontend dashboard | 4–7 h | 01 and 02; reviewed interaction and limitation copy |
| 04 | Persistence and offline | 2–4 h | 03; explicit storage/freshness/offline policy decision |
| 05 | System verification | 2–4 h | 00–04; requirement/test mapping and supported platform definition |
| 06 | Private deployment | 1–2 h | 05; release gates passed and private host/Tailscale access available |
| 07 | Real-world validation | 1–2 weeks elapsed | 06; owner/operator availability and review plan |

**Preliminary total:** 16–29 implementation hours for Phases 00–06. Phase 07 personal validation is an additional 1–2 weeks and is excluded from that total. The estimate is provisional and must be revised only through explicit scope/plan change approval.

## 5. Phase execution cards

Every phase is executed separately. Before starting, the human owner reviews its entry gate. At completion, the authorized agent reports evidence, updates status and RTM, and stops for human sign-off before the next phase. “Regression” means rerunning all previously passing linked mandatory/critical tests plus applicable checks; until there are recorded passing tests, preserve the suite baseline and report that no passing baseline exists.

### Phase 00 — Foundation (1–2 h)

**Scope.** Establish the approved project baseline, capture source-document versions, resolve readiness blockers, and prepare only the project documentation/tooling foundation. No product behavior.

**Dependencies.** Plan approved; access to approved URS/SysRS/SRS or explicit human disposition that implementation remains blocked until supplied; architecture/data/safety/test/RTM proposals reviewed or expressly accepted as provisional implementation inputs.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. Proposed references: DS-AC-009; DSF-RTM-001 sections 2, 5–6; DSF-TS-001 G1 and G10; ARCHITECTURE G1, G6. No test execution IDs should be invented for this phase.

**Tasks.** Inventory and version the exact approved sources; record missing sources. Reconcile approval status and create a decision/open-issue log. Review critical-variable list, exact rolling 72-hour endpoint/inclusivity/buffer semantics, >30–120 minute ageing effect, WMO thunderstorm mapping, threshold configurability, altitude-gust window wording, and architecture freshness conflict. Confirm the React/TypeScript/Vite frontend-first boundary and excluded scope. Establish documentation locations and evidence/status conventions; no dependency installation unless expressly included in an approved implementation task.

**Deliverables.** Source register; resolved-or-blocked decision log; phase baseline and status entry; agreed requirement-to-test update procedure; approved documentation skeleton.

**Entry gate.** Plan approval; owner names the controlling approved source set and confirms missing-source disposition. If approved requirements are still absent and no explicit provisional-input disposition is given, stop before implementation.

**Exit gate.** All source versions and statuses recorded; mandatory scope and criticality traceable or formally blocked; safety/data questions resolved or explicitly deferred with owner, rationale, and affected-feature prohibition; next phase authorized.

**Regression checks.** Confirm no source IDs were altered, no provisional decision was marked approved, and all pre-existing project documents remain unchanged unless an approved document-control task says otherwise.

**Rollback/stop criteria.** Stop if source authority is unclear, the repository contains conflicting approved requirements, or scope expands. Revert only Phase 00 changes if they alter source content without approval; retain a record of the discrepancy.

**Human sign-off.** Owner approves the source baseline, outstanding issue dispositions, and Phase 01 authorization.

**Status update.** Record Phase 00 Not Started / In Progress / Blocked / Complete; source revisions; decisions; evidence links; unresolved blockers; approver/date; next-phase authorization.

### Phase 01 — Weather data integration (3–5 h)

**Scope.** Implement and verify the Open-Meteo forecast/geocoding adapter and normalized validated weather records, including browser-origin access, provenance, units, timestamps, requested rolling horizon, and explicit error/partial-data states.

**Dependencies.** Phase 00 complete; DSF-DSS contract and SRS critical variables approved; exact 72-hour semantics approved; actual browser CORS tested successfully from intended local app origin. If CORS fails, stop for a separately approved architecture decision; do not add a proxy/backend by assumption.

**Requirement/test references.** No approved requirement IDs available. Proposed source IDs: DS-AC-001–005, DS-AC-009; DSF-TC-DATA-001–004, DSF-TC-LOC-001, DSF-TC-READINESS-001; TEST_STRATEGY G5/G9; ARCHITECTURE G1–G4. IDs remain proposed pending source reconciliation.

**Tasks.** Define request/response contract and critical variables from approved sources; perform real browser `fetch` CORS check and record origin/browser/date/request/result; implement Zod boundary validation and provider adapter; normalize wind to m/s and preserve provider, retrieval instant, location, timezone, units, and coverage; join hourly arrays only on exact validated timestamps; distinguish absent/null/unsupported/malformed from measured zero; reject or mark duplicate, unordered, missing, or out-of-coverage timestamps; implement typed geocoding, ambiguity, API/network/timeout/CORS failures; verify actual exact rolling 72-hour coverage and UTC/local-zone conversion including DST.

**Deliverables.** Adapter and normalized data contracts; fixture set; browser CORS evidence; request/response evidence; error-state inventory; updated RTM with exact approved requirement and test IDs.

**Entry gate.** Phase 00 sign-off; actual-browser integration is permitted; provider use and terms are reviewed for this private MVP; variables, units, timestamp policy, and 72-hour inclusivity are explicit.

**Exit gate.** All required fields and failure cases validated against approved contract; actual browser CORS passes; complete exact requested interval evidenced; UTC/DST behavior passes; no missing data is silently zero-filled or interpolated. Failure blocks Phase 02 and downstream use of live weather.

**Regression checks.** Re-run all adapter schema/unit/timestamp/coverage fixtures and prior passing checks; verify error handling and browser CORS after request changes.

**Rollback/stop criteria.** Stop on failed CORS, provider schema/coverage mismatch, unresolved terms, unavailable critical variables, or ambiguity in time contract. Roll back adapter-only changes if they corrupt valid data mapping; do not work around with an unapproved provider/proxy.

**Human sign-off.** Owner reviews browser evidence, data contract, exact 72-hour demonstration, and RTM links; authorizes Phase 02.

**Status update.** Record implementation commit/build, exact request and app origin, browser, test IDs/results, evidence, defects, requirements linked, and blocked/complete status.

### Phase 02 — Domain and assessment (3–5 h)

**Scope.** Implement pure deterministic domain models and conservative per-slot assessment/window selection from validated data, with exact units/boundaries, missing-data behavior, stale policy, altitude caution, daylight filtering, and non-authorization wording.

**Dependencies.** Phase 01 complete; approved safety rules, threshold configuration bounds, WMO mapping and critical-variable definition; ageing decision; approved interpretation of how Caution candidate windows are presented.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. See `TRACEABILITY_MATRIX.md`; proposed references: SR-WIND-001/002, SR-GUST-001/002, SR-RAIN-001–004, SR-TEMP-001/002, SR-VIS-001/002, SR-STORM-001/002, SR-ALT-001–006, SR-DATA-001–006, SR-PRIORITY-001/002, SR-WIN-001–003, SR-DAY-001–005, SR-PROFILE-001–004, SR-STALE-001, SR-UNIT-001, SR-AC-001–009; DS-AC-002/003/006/007; DSF-TC-SAFETY-* and DSF-TC-WINDOW-001 / DSF-TC-DAY-001. All provisional.

**Tasks.** Implement side-effect-free rules independent of React/browser/network; use canonical units and exact boundary operators; implement precedence retaining known adverse findings alongside missing critical data; enforce unknown altitude gust as at least Caution without extrapolation; stale >120 min cannot create a recommended window; Ageing behavior only as signed; avoid expired/gapped/out-of-coverage periods and explain range/limits; optional daylight filtering defaults on and only filters candidate periods; validate profile provenance and bounds; ensure outputs never say “safe,” “approved,” or legally authorized.

**Deliverables.** Domain types/rule functions; deterministic boundary and time fixtures; rule-to-requirement/test evidence; documented unresolved decisions, if any.

**Entry gate.** Phase 01 sign-off; all assessment-critical policy decisions approved. Any unresolved thunderstorm mapping or criticality blocks the affected feature and any release claim of complete storm assessment.

**Exit gate.** Every approved applicable rule has passing linked tests, including exact threshold boundaries, units, UTC/DST, stale boundary, missing/invalid data, altitude caution and windows; open policy decisions are resolved or affected behavior is disabled and formally accepted.

**Regression checks.** Run all Phase 01 checks plus all domain boundary/precedence/window/daylight/profile cases; verify deterministic results and that presentation rounding cannot change classification.

**Rollback/stop criteria.** Stop on any ambiguous rule, mismatch with approved requirement, test failure, or feature behavior that can produce favourable status from critical missing/stale data. Revert the isolated domain change if it changes unrelated outputs.

**Human sign-off.** Safety/product owner reviews rule-to-test evidence and window language; approves dashboard integration.

**Status update.** Record rule IDs, test IDs, result/evidence, open issues, disabled behavior, defects, reviewer, and authorization.

### Phase 03 — Frontend dashboard (4–7 h)

**Scope.** Build the user-facing responsive dashboard for location, forecast, wind, assessment explanations, freshness, status, settings, and visible limitations using the approved React stack.

**Dependencies.** Phases 01–02 complete and signed off; reviewed UX/content for status terminology, altitude gust uncertainty, attribution, privacy, and no-authorization messaging.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. See `TRACEABILITY_MATRIX.md`; proposed references: DS-AC-005/006/007; applicable SR-ALT-001–006, SR-DATA-001–006, SR-WIN-001–003, SR-DAY-001–005, SR-PROFILE-001–004, SR-AC-008; DSF-TC-LOC-001, DSF-TC-SAFETY-ALT-001, DSF-TC-WINDOW-001, DSF-TC-DAY-001, DSF-TC-PROFILE-002; TEST_STRATEGY G2/G3/G7/G10.

**Tasks.** Implement dashboard/view models, location search/selection, forecast and wind charts, loading/empty/error/partial/stale/offline states, assessment explanations, candidate period ranges and limiting reasons, timezone/DST display, optional daylight setting default on, and source/age display. Present manufacturer facts, product defaults, and user limits separately. Keep geolocation user-initiated, handle denial and ambiguity, minimize retained location. Include Open-Meteo attribution as required. Check keyboard/accessibility, responsive desktop/mobile layout, and clear non-authorization language.

**Deliverables.** Dashboard screens/components; accessible interaction evidence; component/E2E workflow evidence; approved content strings; updated RTM and issue list.

**Entry gate.** Domain and data contracts signed off; no placeholder or ambiguous policy presented as a verified result; proposed architecture/module layout approved or explicitly accepted for this phase.

**Exit gate.** Core location-to-forecast-to-assessment flow works; all required state variants communicate their actual data status; altitude unknown never appears as “within limits”; no view implies legality or safety; responsive and accessibility checks pass.

**Regression checks.** Run all prior passing tests, component state cases, location-to-dashboard workflow, threshold explanation consistency, and screen checks on designated supported browsers.

**Rollback/stop criteria.** Stop if UI wording obscures stale/unknown/partial status, if external text is rendered unsafely, if location privacy exceeds approved scope, or if design requires excluded scope. Revert only affected view changes when feasible.

**Human sign-off.** Product/safety owner reviews dashboard and status copy on target form factors and authorizes Phase 04.

**Status update.** Record build identity, linked requirement/test IDs, screenshots or review evidence, device/browser coverage, accessibility issues, defects and sign-off.

### Phase 04 — Preferences and app-shell offline behavior (2–4 h)

**Scope.** Implement LocalStorage preferences and versioned app-shell precaching only. Do not persist weather responses or cache them at runtime. Offline reload explicitly reports forecast unavailable. During a session, a failed refresh retains only the last valid in-memory forecast with source, retrieval time, and age.

**Dependencies.** Phase 03 complete; D-011 and F-006 control scope.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. See `TRACEABILITY_MATRIX.md`; proposed references: DS-AC-007/008; SR-DATA-004/005; SR-AC-005; DSF-TC-FRESH-001, DSF-TC-CACHE-001; TEST_STRATEGY G6; ARCHITECTURE G6. Proposed only.

**Tasks.** Keep TanStack Query as in-memory request state; avoid duplicate sources of truth. If persistence approved, store only validated normalized records with provider, retrieval time, coverage, timezone, schema version and validation status; never replace last valid record with invalid incoming data. Keep LocalStorage to non-sensitive preferences. Define shell cache and any runtime weather caching separately. Show source, age, offline/stale status; ensure shell availability is not described as live forecast availability. Exercise no-cache, usable-cache, provider failure, storage failure, and recovery paths.

**Deliverables.** Approved persistence/offline decision; repository/schema and retention policy if enabled; service-worker/cache policy; offline evidence and updated RTM.

**Entry gate.** Signed data retention and freshness policy; no credentials or unnecessary precise location stored; service-worker and runtime caching behavior approved.

**Exit gate.** Each approved offline scenario verified; invalid data cannot replace valid cache; age/source are visible; stale >120 minutes cannot generate recommended windows; data and shell availability remain distinct.

**Regression checks.** Re-run data/domain/UI suites plus repository schema, quota/write failure, offline transitions and recovery tests. Verify persisted records survive schema/version migration only as approved.

**Rollback/stop criteria.** Stop if cache age/provenance cannot be established, the service worker presents old data as current, storage contains prohibited information, or offline scope lacks policy. Disable runtime caching and retain shell-only or no-offline behavior only if that disposition is approved.

**Human sign-off.** Owner reviews retention, offline behavior, privacy, and stale-data presentation; authorizes Phase 05.

**Status update.** Record enabled/disabled decision, data categories/retention, cache policy, offline cases and evidence, linked IDs, defects, reviewer, and status.

### Phase 05 — System verification (2–4 h)

**Scope.** Verify the integrated MVP against approved requirements, close traceability, run regression and supported-platform checks, and produce a release candidate evidence package.

**Dependencies.** Phases 00–04 complete; approved URS/SysRS/SRS available and mapped; supported device/browser matrix agreed; all release blockers dispositioned by accountable owner.

**Requirement/test references.** Exact requirement IDs unavailable until original sources are supplied. Proposed test plan references: DSF-TS-001 G1–G10; DSF-RTM-001 DSF-TC-*; ARCHITECTURE G1–G6. All proposed until approved. Include all exact approved mandatory/critical cases once imported.

**Tasks.** Map each approved mandatory requirement individually to one or more exact test IDs and check both directions; classify MUST/SHOULD/FUTURE from source; run typecheck, lint/format, production build, unit/component/integration/E2E and full applicable regression suite; conduct real browser CORS, actual offline/platform checks, UTC/DST, stale and exact-window tests; capture environment and artifact identity; triage defects by severity; review privacy, attribution, no-authorization language, and excluded scope; produce release record and known limitations.

**Deliverables.** Updated approved-source register and RTM; test reports/evidence; defect disposition; release candidate identity; gate checklist and limitation record.

**Entry gate.** All prior phase sign-offs recorded; source originals reconciled; mandatory tests identifiable; no unresolved policy that affects assessment correctness.

**Exit gate.** Proposed DSF-TS-001 release criteria met: 100% mandatory mapping; all critical/mandatory acceptance tests pass with evidence; zero unresolved critical/high defects; actual browser CORS, offline, platform, private access plan, build/regression and evidence gates addressed. Any failed/not-evidenced gate blocks release.

**Regression checks.** Full applicable regression suite including all previously passing mandatory/critical tests; repeat failed cases after fixes and preserve original failure evidence.

**Rollback/stop criteria.** Stop release on missing mandatory mapping, any critical/high defect, unresolved safety decision, failed required test, or evidence that cannot be reproduced. Return to the owning phase; do not waive a gate through status wording.

**Human sign-off.** Product/safety owner and release owner review RTM, test evidence, defect dispositions and limitations; authorize or reject private deployment.

**Status update.** Record gate-by-gate Pass/Fail/Blocked/Not Applicable with evidence and rationale; release candidate identity; requirement/test coverage; approver and date.

### Phase 06 — Private deployment (1–2 h)

**Scope.** Serve the approved static build locally with Caddy and reach it privately through Tailscale Serve over HTTPS. Do not expose public inbound ports.

**Dependencies.** Phase 05 has verified and authorized the release candidate for private deployment; private host and Tailscale access are configured by owner; deployment and rollback procedure reviewed.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. See `TRACEABILITY_MATRIX.md`; proposed references: TECH_STACK.md approved deployment direction; TEST_STRATEGY G8–G10; ARCHITECTURE G7; DSF-RTM-001 DSF-TC-READINESS-001. Proposed source links only.

**Tasks.** Build and identify static artifact; serve on localhost; configure private Tailscale Serve HTTPS path; confirm listener binds only to localhost/private intended interface; verify remote access from authorized tailnet client and failure from outside; confirm no public inbound firewall/router ports opened; record deployment identity, access method, backup and rollback. Recheck privacy notice/attribution and avoid secrets in artifact.

**Deliverables.** Private deployment record; artifact/build identity; access and no-public-port evidence; rollback instructions; operational limitation note.

**Entry gate.** Human release approval; all applicable DSF-TS-001 gates passed and evidenced; host and tailnet owner approval.

**Exit gate.** Intended private users can reach HTTPS application via Tailscale; local static build functions; no public inbound ports; rollback restores prior known build; access and limitations documented.

**Regression checks.** Run smoke workflows on deployed artifact; compare artifact identity to approved release candidate; re-run private access and no-public-reachability checks.

**Rollback/stop criteria.** Stop and roll back on public reachability, unexpected interface binding, broken HTTPS/access, artifact mismatch, critical runtime issue, or exposure of sensitive data. Disable Tailscale Serve or restore prior build; do not open ports to troubleshoot.

**Human sign-off.** Deployment owner verifies access controls, no public ports, smoke evidence and rollback; authorizes Phase 07.

**Status update.** Record date, artifact identity, host, private URL/access method in restricted project record, tests, reachability evidence, rollback point, approver, and current status.

### Phase 07 — Real-world validation (1–2 weeks)

**Scope.** Personal validation of usability and data presentation in representative planning workflows; this does not establish safety, forecast accuracy, or legal authorization.

**Dependencies.** Phase 06 signed off; owner defines locations/devices/use cases and a safe observation protocol; no flight is undertaken solely because the application shows a favourable or caution status.

**Requirement/test references.** Exact URS/SysRS/SRS IDs still required. Use only approved validation cases; proposed links DSF-TS-001 G7/G10 and applicable DSF-RTM-001 cases. Record observations separately from formal test pass results.

**Tasks.** Use representative locations and workflows across desktop/mobile browsers, time zones/DST where relevant, connectivity loss/recovery, and weather refreshes. Compare displayed source/time/coverage/status with available provider records and current observations without treating them as proof of forecast accuracy. Record confusion, missing context, location issues, stale/offline behavior and enhancement requests. File defects and proposed changes; route requirement/safety changes through change control.

**Deliverables.** Dated validation log, issue/defect list, observed limitations, user review and recommendation to continue, revise, or stop; updated RTM/status.

**Entry gate.** Private deployment approved; validation protocol and non-operational-use limitations accepted by participant/owner.

**Exit gate.** Planned observation period completed or explicitly stopped; all findings dispositioned; no open critical/high defect; owner accepts limitations and decides whether to approve an MVP release or return to an earlier phase. This gate does not certify safe flight or forecast accuracy.

**Regression checks.** Reproduce and verify any discovered defect in a controlled environment; run linked regression tests after fixes; do not convert field observations alone into a test pass.

**Rollback/stop criteria.** Stop validation and disable access if misleading status, stale-data confusion, privacy issue, major mismatch, or any unsafe reliance is observed. Return to affected phase; preserve evidence and notify owner.

**Human sign-off.** Product/safety owner reviews findings, defect dispositions, and limitations; separately authorizes any subsequent release or scope change.

**Status update.** Weekly and at completion: dates, environments, workflows, observations, defects, test evidence, unresolved issues, current release status, and owner decision.

## 6. Agent execution protocol

1. Inspect the approved source documents and current workspace state before each phase. Read AGENTS.md and applicable project instructions. Do not treat this plan or a proposed source as approval of its own underlying policy.
2. Execute one phase at a time. Stop at each phase exit gate and wait for recorded human sign-off before starting the next phase.
3. Preserve exact IDs and source wording. Do not create URS/SysRS/SRS IDs, alter approved requirements, or infer priority/criticality. Update DSF-RTM-001 bidirectionally with every approved requirement/test/evidence change.
4. No scope changes. If a mismatch, dependency, or proposed new module appears, report it as a blocker/change request with impact; do not implement it until approved.
5. For every change, run the linked tests and required regression checks; retain test commands, date/time UTC, source and build identity, environment/browser/device, result, evidence, and defect links. Do not mark unexecuted tests Pass. Report blockers plainly.
6. Update the phase status, RTM, decision/defect logs, and overall project status after each phase. Separate implementation status, verification status, and approval status.
7. Stop for human review at every phase exit, every unresolved safety/data decision, and the final private release gate. Only continue on explicit sign-off.

## 7. Repository documentation structure

Keep these planning and release records at the repository root unless an approved repository convention specifies otherwise:

```text
README.md
AGENTS.md                         # project execution instructions, if present
URS.md / SysRS.md / SRS.md        # approved originals; preserve their real filenames and IDs
TECH_STACK.md                     # approved technology decisions
ARCHITECTURE.md                   # approval status must be reconciled
DATA_SOURCES.md                   # DSF-DSS-001
SAFETY_RULES.md                   # DSF-SAR-001
TEST_STRATEGY.md                  # DSF-TS-001
TRACEABILITY_MATRIX.md            # DSF-RTM-001
IMPLEMENTATION_PLAN.md            # DSF-IP-001, this proposal
DECISIONS.md                      # approved decisions and dispositions, if adopted
TEST_EVIDENCE/                    # immutable/reviewable run records, if adopted
RELEASES/                         # release records and rollback notes, if adopted
src/                              # implementation only after phase approval
```

This layout is a plan recommendation, not an assertion that all files/directories currently exist or are approved. Do not fabricate missing source documents. Retain provenance, version, status and approval date in each controlled document. Evidence should avoid secrets and unnecessary precise personal location.

## 8. Private release checklist

A private MVP release may proceed only when each applicable item is evidenced and signed off:

- [ ] Approved URS, SysRS, SRS and source revisions present; every mandatory requirement has an exact RTM row and linked test.
- [ ] Proposed architecture/data/safety/test/RTM documents have approved status or written, scoped disposition; conflicts are resolved or affected behavior excluded.
- [ ] Exact rolling 72-hour semantics and required-variable contract approved and verified; UTC storage, location IANA timezone, local display and DST checks pass.
- [ ] Browser-origin Open-Meteo fetch/CORS passes and evidence records app origin, browser, date, request and result; provider attribution/terms reviewed.
- [ ] Conservative rule boundaries, precedence, missing data, >120-minute stale behavior, Ageing effect, altitude-gust caution/window wording, daylight default-on, WMO mapping and configuration limits are approved and tested.
- [ ] No assessment or window is described as safe, approved, legal authorization, waterproof, or a guarantee; known adverse facts remain visible and missing critical data cannot yield Favourable.
- [ ] Privacy review confirms user-initiated geolocation, minimal retention, no secret in bundle/storage, and safe handling of provider text.
- [ ] Offline behavior is tested per signed policy; source/age are visible and shell availability is not confused with live weather.
- [ ] Typecheck, lint/format checks, production build, applicable unit/component/integration/E2E and full regression suite pass with reproducible evidence; no unresolved critical/high defects.
- [ ] Supported Android/desktop browser combinations manually checked and recorded.
- [ ] Static artifact served on localhost through Caddy and privately via Tailscale Serve HTTPS; authorized access verified, no public inbound ports opened, outside access unavailable, rollback tested.
- [ ] Release record includes artifact identity, source revisions, evidence, known limitations, defect dispositions, approvers and date.

Public hosting, public ports, backend, and deferred capabilities are explicitly outside this checklist and need separate approved planning and release review.

## 9. Unresolved source gaps and conflicts before sign-off

1. **Missing approved URS, SysRS, and SRS:** exact IDs, priorities, criticality, acceptance tests, and requirement-to-plan mappings cannot be verified. Provide originals before implementation sign-off.
2. **Missing original TD-001:** only secondary summaries exist; exact test case IDs, raw requests, captures, and evidence cannot be cited. The browser CORS item remains partial/not verified; actual browser fetch is still required.
3. **Proposed-source status:** architecture, data, safety, test strategy, and RTM are not all approved. Decide which are approved inputs and resolve their open issues before affected work.
4. **Exact rolling 72-hour contract:** inclusivity, provider buffer, and sample/window semantics unresolved; 72 samples span 71 elapsed hours.
5. **Ageing behavior:** >30 to <=120 minutes display label is specified in proposals, but impact on classification is unresolved. Stale >120 minutes cannot create a recommended window.
6. **Freshness conflict:** proposed 120-minute stale rule conflicts with `ARCHITECTURE.md` saying freshness/stale limits are unset; reconcile in controlled documents.
7. **Thunderstorm mapping:** exact WMO code mapping and unmapped-code criticality unresolved.
8. **Threshold/profile configuration:** permitted editable fields and bounds, and conflict between configurability and non-relaxable defaults, unresolved.
9. **Altitude gust candidate windows:** policy mandates minimum Caution when selected-altitude gust is unknown; product wording/window display must preserve that and cannot claim safe/approved.
10. **Critical variables and field semantics:** approved SRS must define criticality, including visibility and precipitation interpretation; full provider variable/unit/null checks remain incomplete.
11. **Persistence/offline policy:** IndexedDB use, freshness, retention, cache invalidation, and service-worker runtime behavior are deferred in the approved stack and proposed architecture; human decision needed before enabling.
12. **Private deployment prerequisites:** local host/Tailscale availability and operational ownership must be confirmed. No public-host target is approved.

Until these gaps are resolved or explicitly dispositioned with an owner and rationale, this document remains **Proposed for approval**, and affected implementation phases remain blocked at their stated entry gates.

## 10. References

- `TECH_STACK.md` — v1.0, Approved.
- `ARCHITECTURE.md` — v1.0, Proposed for review.
- `DATA_SOURCES.md` — DSF-DSS-001 v1.0, Proposed for sign-off.
- `SAFETY_RULES.md` — DSF-SAR-001 v1.0, Proposed for sign-off.
- `TEST_STRATEGY.md` — DSF-TS-001 v1.0, Proposed for review.
- `TRACEABILITY_MATRIX.md` — DSF-RTM-001 v1.0, Proposed for review.
- Approved URS, SysRS, SRS — unavailable in the inspected repository.
- Original TD-001 / `TECHNICAL_VALIDATION.md` — unavailable; summary only in available documents.


## Reconciled deployment gate interpretation (F-008)

This amendment supersedes any circular Phase 05/06 dependency in the earlier phase cards. Phase 05 completes system verification and authorizes deployment of the verified release candidate to the private Ubuntu Server. Phase 06 deploys and verifies that exact artifact, HTTPS, tailnet-only access, rollback and absence of public ports; Phase 06 does not require Phase 05 to verify a deployment that has not yet occurred. Phase 07 records the owner's personal validation and acceptance. These stages remain future work and are not authorized by this documentation package.

All agent work follows root `AGENTS.md`; vendor-specific files only point to that protocol.


## Cross-vendor verification rule

For Phases 01–02, the implementing agent must not be the sole reviewer: a different agent/vendor performs an independent review of the provider/data contract and domain safety rules, respectively. Record reviewer, harness/vendor/model, scope and findings in project evidence/status. If no independent reviewer is available, mark the review blocked and do not claim the phase gate passed.
