# DroneSafeFlight Implementation Plan

**Document ID:** DSF-IP-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for approval  
**Date:** 2026-12-05  
**Language:** English  
**Planning estimate:** 16–29 hours, excluding Phase 07 personal validation (1–2 weeks)

## Revision note

Review-1 fixes (reviews/p00-docs-review-1.md); DECISIONS.md v1.4 controls approved policy. This document remains Proposed v1.1 pending owner review.

## 1. Purpose, authority, and status

This plan is the proposed execution sequence for the frontend-first DroneSafeFlight MVP. It is not approval to begin implementation. Approval of this plan does not approve the proposed supporting documents or authorize implementation. `TECH_STACK.md` v1.0 is Approved. `ARCHITECTURE.md` v1.1, `DATA_SOURCES.md` DSF-DSS-001 v1.1, `SAFETY_RULES.md` DSF-SAR-001 v1.1, `TEST_STRATEGY.md` DSF-TS-001 v1.1, and `TRACEABILITY_MATRIX.md` DSF-RTM-001 v1.4 remain Proposed pending review. Approved URS, SysRS, and SRS are v1.0. The TD-001 summary remains unverified source evidence.

Requirement links use the approved IDs in URS.md, SysRS.md and SRS.md and the mappings in TRACEABILITY_MATRIX.md v1.4. Safety/data policy follows DECISIONS.md v1.4. Test IDs in the RTM remain Not Run until executed. Stop at a phase gate if an actual ambiguity or mismatch is found; do not invent IDs or policy.

## 2. Scope and constraints

### Included MVP direction

- React + TypeScript + Vite frontend, using the approved stack in `TECH_STACK.md`: Tailwind CSS, Lucide, Recharts, TanStack Query, Zod, in-memory forecast state, LocalStorage for preferences only, Workbox app-shell-only service worker, Vitest/React Testing Library, Playwright, ESLint/Prettier, npm and Node.js LTS.
- Open-Meteo forecast and geocoding through a provider adapter; browser-origin CORS must be verified before depending on live calls.
- Deterministic, conservative weather assessment and candidate periods with visible limitations.
- 73 inclusive hourly samples from floorHour(now) through floorHour(now)+72 h, spanning 72 elapsed hours, stored/compared in UTC and displayed in the selected location's IANA timezone (D-012).
- Recent is <=30 minutes; Ageing is >30 and <=120 minutes and imposes at least Caution; Stale is >120 minutes, prevents windows and is Insufficient unless a known Unfavourable finding applies (D-004, F-001, AD-005 pending owner review).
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
| URS | FW-URS-001 v1.0, Approved 2026-12-05 | Requirements and links are recorded in TRACEABILITY_MATRIX.md v1.4. |
| SysRS | FW-SYSRS-001 v1.0, Approved 2026-12-05 | Requirements and links are recorded in TRACEABILITY_MATRIX.md v1.4. |
| SRS | FW-SRS-001 v1.0, Approved 2026-12-05 | Requirement, priority and acceptance IDs are mapped in TRACEABILITY_MATRIX.md v1.4. |
| `TECH_STACK.md` | v1.0, Approved, 2026-12-04 | Authoritative technology choices and deployment direction; not proof of integration. |
| `ARCHITECTURE.md` | v1.1, Proposed for review | Candidate boundaries/modules and gates G1–G8 only, pending approval. |
| `DATA_SOURCES.md` | DSF-DSS-001 v1.1, Proposed for sign-off | Exact DS-AC-001–009 references are provisional. |
| `SAFETY_RULES.md` | DSF-SAR-001 v1.1, Proposed for sign-off | Exact SR-* references are provisional; resolve listed issues before affected behavior. |
| `TEST_STRATEGY.md` | DSF-TS-001 v1.1, Proposed for review | Gates G1–G10 and verification methods are proposed. |
| `TRACEABILITY_MATRIX.md` | DSF-RTM-001 v1.4, Proposed for review | Exact proposed DSF-TC-* IDs can be referenced; all are Not Run. |
| TD-001 | Historical summary only; underlying evidence unverified | Summary says 11 PASS / 1 PARTIAL; browser CORS remains unverified. Not implementation evidence. |

Preserve approved IDs and wording; update DSF-RTM-001 bidirectionally with every approved requirement/test/evidence change. Do not assign new URS/SysRS/SRS IDs in this plan.

## 4. Phase overview

| Phase | Name | Estimate | Dependencies |
|---|---|---:|---|
| 00 | Foundation | 1–2 h | Human approval of this plan and required source/gap disposition |
| 01 | Weather data integration | 3–5 h | 00 sign-off; browser CORS check is first Phase 01 task; failure stops Phase 01 |
| 02 | Domain and assessment | 3–5 h | 01; approved safety-policy decisions and exact requirements |
| 03 | Frontend dashboard | 4–7 h | 01 and 02; reviewed interaction and limitation copy |
| 04 | Preferences and app-shell offline behavior | 2–4 h | 03; D-011 |
| 05 | System verification | 2–4 h | 00–04; requirement/test mapping and supported platform definition |
| 06 | Private deployment | 1–2 h | 05; release gates passed and private host/Tailscale access available |
| 07 | Real-world validation | 1–2 weeks elapsed | 06; owner/operator availability and review plan |

**Preliminary total:** 16–29 implementation hours for Phases 00–06. Phase 07 personal validation is an additional 1–2 weeks and is excluded from that total. The estimate is provisional and must be revised only through explicit scope/plan change approval.

## 5. Phase execution cards

Every phase is executed separately. Before starting, the human owner reviews its entry gate. At completion, the authorized agent reports evidence, updates status and RTM, and stops for human sign-off before the next phase. “Regression” means rerunning all previously passing linked mandatory/critical tests plus applicable checks; until there are recorded passing tests, preserve the suite baseline and report that no passing baseline exists.

### Phase 00 — Foundation (1–2 h)

**Scope.** Establish the approved project baseline, capture source-document versions, resolve readiness blockers, and prepare only the project documentation/tooling foundation. No product behavior.

**Dependencies.** Plan approved; approved URS/SysRS/SRS v1.0 and DECISIONS v1.4 are the baseline; proposed architecture/data/safety/test/RTM documents reviewed for consistency before implementation.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. Proposed references: DS-AC-009; DSF-RTM-001 sections 2, 5–6; DSF-TS-001 G1 and G10; ARCHITECTURE G1, G6. No test execution IDs should be invented for this phase.

**Tasks.** Inventory and version approved sources. Reconcile approval status and record decisions. Apply D-002–D-012 for critical variables, inclusive 72-hour coverage, ageing, WMO mapping, threshold configurability, altitude-gust windows, and freshness. Confirm the React/TypeScript/Vite frontend-first boundary and excluded scope. Establish documentation locations and evidence/status conventions; no dependency installation unless expressly included in an approved implementation task.

**Deliverables.** Source register; resolved-or-blocked decision log; phase baseline and status entry; agreed requirement-to-test update procedure; approved documentation skeleton.

**Entry gate.** Plan approval and owner sign-off of the Phase 00 documentation package. Phase 01 remains separately authorized only after Phase 00 sign-off.

**Exit gate.** Source versions/statuses and mandatory traceability are recorded; review findings are dispositioned; separate Phase 01 authorization is recorded after Phase 00 sign-off.

**Regression checks.** Confirm no source IDs were altered, no provisional decision was marked approved, and all pre-existing project documents remain unchanged unless an approved document-control task says otherwise.

**Rollback/stop criteria.** Stop if source authority is unclear, the repository contains conflicting approved requirements, or scope expands. Revert only Phase 00 changes if they alter source content without approval; retain a record of the discrepancy.

**Human sign-off.** Owner approves the Phase 00 documentation package and records separate Phase 01 authorization.

**Status update.** Record Phase 00 Not Started / In Progress / Blocked / Complete; source revisions; decisions; evidence links; unresolved blockers; approver/date; next-phase authorization.

### Phase 01 — Weather data integration (3–5 h)

**Scope.** Implement and verify the Open-Meteo forecast/geocoding adapter and normalized validated weather records, including browser-origin access, provenance, units, timestamps, requested rolling horizon, and explicit error/partial-data states.

**Dependencies.** Phase 00 signed off; approved data contract and critical variables available. The browser CORS check is performed as the first Phase 01 task; failure stops Phase 01 for a separately approved architecture decision. Do not add a proxy/backend by assumption.

**Requirement/test references.** Approved requirement IDs are available in URS.md, SysRS.md and SRS.md; see TRACEABILITY_MATRIX.md v1.4. Relevant proposed references: DS-AC-001–005/009; DSF-TC-DATA-001–004, DSF-TC-LOC-001 and DSF-TC-READINESS-001; TEST_STRATEGY G5/G9; ARCHITECTURE G1–G4.

**Tasks.** First perform real browser `fetch` CORS check and record origin/browser/date/request/result; if it fails, stop Phase 01. Then define request/response contract and critical variables from approved sources; implement Zod boundary validation and provider adapter; normalize wind to m/s and preserve provider, retrieval instant, location, timezone, units, and coverage; join hourly arrays only on exact validated timestamps; distinguish absent/null/unsupported/malformed from measured zero; reject or mark duplicate, unordered, missing, or out-of-coverage timestamps; implement typed geocoding, ambiguity, API/network/timeout/CORS failures; verify actual exact rolling 72-hour coverage and UTC/local-zone conversion including DST.

**Deliverables.** Adapter and normalized data contracts; fixture set; browser CORS evidence; request/response evidence; error-state inventory; updated RTM with exact approved requirement and test IDs.

**Entry gate.** Phase 00 sign-off; actual-browser integration is permitted; provider use and terms are reviewed for this private MVP; variables, units, timestamp policy, and 72-hour inclusivity are explicit.

**Exit gate.** All required fields and failure cases validated against approved contract; actual browser CORS passes; complete exact requested interval evidenced; UTC/DST behavior passes; no missing data is silently zero-filled or interpolated. Failure blocks Phase 02 and downstream use of live weather.

**Regression checks.** Re-run all adapter schema/unit/timestamp/coverage fixtures and prior passing checks; verify error handling and browser CORS after request changes.

**Rollback/stop criteria.** Stop on failed CORS, provider schema/coverage mismatch, unresolved terms, unavailable critical variables, or ambiguity in time contract. Roll back adapter-only changes if they corrupt valid data mapping; do not work around with an unapproved provider/proxy.

**Human sign-off.** Owner reviews browser evidence, data contract, exact 72-hour demonstration, and RTM links; authorizes Phase 02.

**Status update.** Record implementation commit/build, exact request and app origin, browser, test IDs/results, evidence, defects, requirements linked, and blocked/complete status.

### Phase 02 — Domain and assessment (3–5 h)

**Scope.** Implement pure deterministic domain models and conservative per-slot assessment/window selection from validated data, with exact units/boundaries, missing-data behavior, stale policy, altitude caution, daylight filtering, and non-authorization wording.

**Dependencies.** Phase 01 complete; proposed safety rules reviewed; D-004, D-006, D-007, D-008 and D-003 control ageing, criticality, WMO mapping, thresholds and Pilot-review windows.

**Requirement/test references.** Approved URS/SysRS/SRS IDs are available in the controlling Phase 00 baseline. See `TRACEABILITY_MATRIX.md`; proposed references: SR-WIND-001/002, SR-GUST-001/002, SR-RAIN-001–004, SR-TEMP-001/002, SR-VIS-001/002, SR-STORM-001/002, SR-ALT-001–006, SR-DATA-001–006, SR-PRIORITY-001/002, SR-WIN-001–003, SR-DAY-001–005, SR-PROFILE-001–004, SR-STALE-001, SR-UNIT-001, SR-AC-001–009; DS-AC-002/003/006/007; DSF-TC-SAFETY-* and DSF-TC-WINDOW-001 / DSF-TC-DAY-001. All provisional.

**Tasks.** Implement side-effect-free rules independent of React/browser/network; use canonical units and exact boundary operators; implement precedence retaining known adverse findings alongside missing critical data; enforce unknown altitude gust as at least Caution without extrapolation; stale >120 min cannot create a recommended window; Ageing behavior per D-004; avoid expired/gapped/out-of-coverage periods and explain range/limits; optional daylight filtering defaults on and only filters candidate periods; validate profile provenance and bounds; ensure outputs never say “safe,” “approved,” or legally authorized.

**Deliverables.** Domain types/rule functions; deterministic boundary and time fixtures; rule-to-requirement/test evidence; documented defects or ambiguities, if any.

**Entry gate.** Phase 01 sign-off; all assessment-critical policy decisions approved. Apply the approved WMO mapping and critical-variable definition from D-006/D-007.

**Exit gate.** Every approved applicable rule has passing linked tests, including exact threshold boundaries, units, UTC/DST, stale boundary, missing/invalid data, altitude caution and windows; any newly discovered ambiguity is reported for disposition before affected behavior continues.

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

**Tasks.** Keep TanStack Query as in-memory request state; avoid duplicate sources of truth. Do not persist weather responses or cache them at runtime. Store preferences only in LocalStorage. The service worker precaches the versioned app shell only. Show source, retrieval time and age for in-session last-valid forecast; an offline reload states that no forecast is available. Exercise shell-only offline and refresh-failure paths (D-011).

**Deliverables.** LocalStorage preference handling; app-shell-only precache; offline and refresh-failure evidence; updated RTM.

**Entry gate.** Phase 03 complete; D-011 controls retention and offline scope; no credentials or unnecessary precise location stored.

**Exit gate.** App-shell-only offline behavior and preference handling are verified; in-session last-valid forecast shows source/age on refresh failure; offline reload reports forecast unavailable.

**Regression checks.** Re-run applicable data/domain/UI suites plus app-shell offline transitions, refresh-failure retention, and recovery checks.

**Rollback/stop criteria.** Stop if the service worker presents the shell as live forecast, storage contains prohibited information, or offline behavior violates D-011. Retain app-shell-only caching and in-session memory behavior.

**Human sign-off.** Owner reviews retention, offline behavior, privacy, and stale-data presentation; authorizes Phase 05.

**Status update.** Record enabled/disabled decision, data categories/retention, cache policy, offline cases and evidence, linked IDs, defects, reviewer, and status.

### Phase 05 — System verification (2–4 h)

**Scope.** Verify the integrated MVP against approved requirements, close traceability, run regression and supported-platform checks, and produce a release candidate evidence package.

**Dependencies.** Phases 00–04 complete; approved URS/SysRS/SRS available and mapped; supported device/browser matrix agreed; all release blockers dispositioned by accountable owner.

**Requirement/test references.** Approved requirement IDs are in the baseline SRS; see TRACEABILITY_MATRIX.md v1.4. Proposed test plan references: DSF-TS-001 G1–G10; DSF-RTM-001 DSF-TC-*; ARCHITECTURE G1–G6. All proposed until approved. Include all exact approved mandatory/critical cases once imported.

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
7. For Phases 01–02, use an independent reviewer from a different vendor than the implementer; record reviewer identity and findings. Stop for human review at each phase exit and final private release gate; continue only on recorded sign-off.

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

## 9. Remaining evidence and approval gates

1. Owner review of proposed supporting documents and Phase 00 sign-off remain required before Phase 01 authorization.
2. Perform browser CORS check as the first Phase 01 task; failure stops Phase 01.
3. Validate provider field support/nullability, terms and attribution as phase evidence.
4. Apply decisions D-002–D-015 and F-001–F-008 from the controlling records.
5. Original TD-001 report is not included; secondary summaries remain unverified.
6. Confirm private deployment prerequisites and operational ownership before Phase 06.

This document remains Proposed for approval; phase entry gates and the separate Phase 01 authorization requirement remain in force.

## 10. References

- `TECH_STACK.md` — v1.0, Approved.
- `ARCHITECTURE.md` — v1.1, Proposed for review.
- `DATA_SOURCES.md` — DSF-DSS-001 v1.1, Proposed for sign-off.
- `SAFETY_RULES.md` — DSF-SAR-001 v1.1, Proposed for sign-off.
- `TEST_STRATEGY.md` — DSF-TS-001 v1.1, Proposed for review.
- `TRACEABILITY_MATRIX.md` — DSF-RTM-001 v1.4, Proposed for review.
- Approved requirements: URS FW-URS-001 v1.0, SysRS FW-SYSRS-001 v1.0, SRS FW-SRS-001 v1.0.
- TD-001 summary — underlying evidence is unverified.
