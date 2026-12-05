# DroneSafeFlight Requirements Traceability Matrix

**Document ID:** DSF-RTM-001  
**Version:** 1.4 — proposed amendment  
**Status:** Proposed for review — not approved  
**Date:** 2026-12-05  
**Supersedes:** v1.1. v1.2 applies DSF-DEC-001 v1.1: D-012 unblocks FCT-001/AT-004; D-005b withdrawn; second profile is DJI Mini 5 Pro.  
**Naming note:** Requirement IDs keep their FlightWeather-era prefixes (`UR-`, `SYS-`, `SRS-`, `AT-`). They are never renumbered.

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

## 1. Chain and sources

`UR → SYS → SRS → module → data/safety rule or decision → test case → evidence`

| Source | Identity | Status |
|---|---|---|
| URS | FW-URS-001 v1.0 | Approved 2026-12-05 |
| SysRS | FW-SYSRS-001 v1.0 | Approved 2026-12-05 |
| SRS | FW-SRS-001 v1.0 | Approved 2026-12-05 |
| Decisions | DSF-DEC-001 v1.3 | Approved 2026-12-05 |
| Data sources | DSF-DSS-001 v1.0 | Proposed; amendments pending per DSF-DEC-001 |
| Safety rules | DSF-SAR-001 v1.0 | Proposed; amendments pending per DSF-DEC-001 |
| Architecture | ARCHITECTURE.md v1.0 | Proposed; module names below are candidates |
| Test strategy | DSF-TS-001 v1.0 | Proposed |
| TD-001 | Original report unavailable | Summary only; browser CORS partial |

## 2. Parent mapping (URS ↔ SysRS)

Every SYS-0nn traces to UR-0nn with the same number (SYS-001→UR-001 … SYS-016→UR-016), as stated in the SysRS. SYS-SAF-* and SYS-NF-* are system constraints with no URS parent ("Constraint" below). All 16 MVP URS requirements have a SysRS child.

## 3. Conventions

- **Pri:** MUST / SHOULD / FUTURE per DSF-DEC-001 D-001.
- **Crit (approved, D-015):** a test case is *critical* if it verifies a SYS-SAF-* requirement or any SR-* safety rule, plus DSF-TC-NF-001. 24 cases, marked ★; all must pass for release (TEST_STRATEGY G3).
- **Status values:** Not Run · Pass · Fail · Blocked · N/A (with reason). Every case starts **Not Run**. Implementation status for every row is **Not started**.
- Test IDs `DSF-TC-*` are project test IDs. `AT-*` are the SRS acceptance tests and are run as named scenarios inside the linked DSF-TC cases.

## 4. SRS requirements → verification

| SRS ID | Pri | SYS parent | UR parent | Candidate module | Rules / decisions | Test case(s) | AT | Status |
|---|---|---|---|---|---|---|---|---|
| SRS-LOC-001 | MUST | SYS-002 | UR-002 | features/locations | DS-AC-005 | DSF-TC-LOC-001 | AT-001 | Not Run |
| SRS-LOC-002 | MUST | SYS-003 | UR-003 | features/locations; adapters/openmeteo | — | DSF-TC-LOC-002 | AT-003 | Not Run |
| SRS-LOC-003 | MUST | SYS-003 | UR-003 | features/locations | DS-AC-005 | DSF-TC-LOC-002 | — | Not Run |
| SRS-LOC-004 | MUST | SYS-003 | UR-003 | features/locations | — | DSF-TC-LOC-002 | — | Not Run |
| SRS-LOC-005 | MUST | SYS-004 | UR-004 | features/locations; features/forecast | — | DSF-TC-LOC-003 | AT-003 | Not Run |
| SRS-LOC-006 | MUST | SYS-002 | UR-002 | features/locations | DS-AC-005 | DSF-TC-LOC-001 | AT-002 | Not Run |
| SRS-LOC-007 | MUST | SYS-005 | UR-005 | domain/location; adapters/openmeteo | DS-AC-001 | DSF-TC-LOC-003, DSF-TC-FCT-003 | AT-020 | Not Run |
| SRS-WEA-001 | MUST | SYS-004 | UR-004 | adapters/openmeteo; features/forecast | DS-AC-001 | DSF-TC-WEA-001 | AT-001 | Not Run |
| SRS-WEA-002 | MUST | SYS-004, SYS-006 | UR-004, UR-006 | features/forecast | DS-AC-004 | DSF-TC-WEA-001 | — | Not Run |
| SRS-WEA-003 | MUST | SYS-004 | UR-004 | features/forecast | SR-DAY-003 | DSF-TC-WEA-002 | — | Not Run |
| SRS-WEA-004 | MUST | SYS-004 | UR-004 | features/forecast | DS-AC-002 | DSF-TC-WEA-001 | — | Not Run |
| SRS-WEA-005 | MUST | SYS-013 | UR-013 | features/forecast | DS-AC-001 | DSF-TC-WEA-003 | — | Not Run |
| SRS-WEA-006 | MUST | SYS-013 | UR-013 | features/forecast | DS-AC-007 | DSF-TC-WEA-003, DSF-TC-FRESH-001 | — | Not Run |
| SRS-WEA-007 | MUST | SYS-013 | UR-013 | adapters/openmeteo; features/forecast | DS-AC-004, SR-DATA-001 | DSF-TC-DATA-004 ★ | — | Not Run |
| SRS-WEA-008 | MUST | SYS-004 | UR-004 | features/forecast | — | DSF-TC-WEA-004 | — | Not Run |
| SRS-FCT-001 | MUST | SYS-005 | UR-005 | adapters/openmeteo; domain/weather | DS-AC-009, D-012 | DSF-TC-FCT-001 | AT-004 | Not Run |
| SRS-FCT-002 | MUST | SYS-005 | UR-005 | features/forecast | — | DSF-TC-FCT-002 | AT-005 | Not Run |
| SRS-FCT-003 | MUST | SYS-005 | UR-005 | features/forecast | — | DSF-TC-FCT-002 | AT-005 | Not Run |
| SRS-FCT-004 | MUST | SYS-005 | UR-005 | shared/time; features/forecast | DS-AC-001 | DSF-TC-FCT-003 | AT-020 | Not Run |
| SRS-FCT-005 | MUST | SYS-013 | UR-013 | domain/weather; features/forecast | DS-AC-003, SR-DATA-003, SR-WIN-002, D-012 | DSF-TC-FCT-001, DSF-TC-DATA-003 ★ | — | Not Run |
| SRS-FCT-006 | MUST | SYS-SAF-006 | Constraint | features/forecast | Gap: no rule text yet (STATUS task P00-07) | DSF-TC-FCT-004 ★ | — | Not Run |
| SRS-WND-001 | MUST | SYS-007 | UR-007 | features/wind | D-002 | DSF-TC-WND-001 | AT-006 | Not Run |
| SRS-WND-002 | MUST | SYS-007 | UR-007 | features/wind | D-002 | DSF-TC-WND-001 | AT-006 | Not Run |
| SRS-WND-003 | MUST | SYS-006 | UR-006 | features/wind | SR-ALT-004 | DSF-TC-WND-002 | — | Not Run |
| SRS-WND-004 | MUST | SYS-007 | UR-007 | — | D-002 | — | AT-019 | **N/A (D-002: no interpolation)** |
| SRS-WND-005 | MUST | SYS-SAF-008 | Constraint | domain/assessment; features/wind | SR-ALT-001–003 | DSF-TC-SAFETY-ALT-001 ★ | — | Not Run |
| SRS-WND-006 | MUST | SYS-006 | UR-006 | adapters/openmeteo; features/wind | Direction "from", degrees true (STATUS task P00-05) | DSF-TC-WND-002 | — | Not Run |
| SRS-WND-007 | MUST | SYS-007 | UR-007 | features/wind | — | DSF-TC-FCT-002 | AT-005 | Not Run |
| SRS-WND-008 | MUST | SYS-SAF-007 | Constraint | features/wind | D-002 | DSF-TC-WND-003 ★ | — | Not Run |
| SRS-DRN-001 | MUST | SYS-009 | UR-009 | domain/drone; features/settings | D-010 | DSF-TC-PROFILE-002 ★ | — | Not Run |
| SRS-DRN-002 | MUST | SYS-009 | UR-009 | domain/drone | SR-PROFILE-001, D-005, D-010 | DSF-TC-PROFILE-002 ★ | — | Not Run |
| SRS-DRN-003 | MUST | SYS-SAF-005 | Constraint | domain/drone; features/settings | SR-PROFILE-001/002, DS-AC-006 | DSF-TC-PROFILE-001 ★ | — | Not Run |
| SRS-DRN-004 | MUST | SYS-009 | UR-009 | domain/drone | SR-PROFILE-004, D-008 | DSF-TC-PROFILE-002 ★ | — | Not Run |
| SRS-DRN-005 | MUST | SYS-010 | UR-010 | features/assessment | D-008 | DSF-TC-PROFILE-003 | AT-011 | Not Run |
| SRS-DRN-006 | MUST | SYS-SAF-002 | Constraint | domain/assessment | SR-DATA-006, D-010 | DSF-TC-PROFILE-004 ★ | — | Not Run |
| SRS-DRN-007 | MUST | SYS-SAF-005 | Constraint | domain/drone | SR-PROFILE-002, DS-AC-006, D-010 | DSF-TC-PROFILE-001 ★ | — | Not Run |
| SRS-ASM-001 | MUST | SYS-010 | UR-010 | domain/assessment | SR-WIND/GUST/RAIN/TEMP/VIS/STORM, D-008 | DSF-TC-SAFETY-WIND-001 ★, -GUST-001 ★, -RAIN-001 ★, -RAIN-002 ★, -TEMP-001 ★, -VIS-001 ★, -STORM-001 ★ | AT-007, AT-008 | Not Run |
| SRS-ASM-002 | MUST | SYS-010 | UR-010 | domain/assessment | SR-AC-001 | DSF-TC-ASM-004, DSF-TC-SAFETY-AC-001 ★ | — | Not Run |
| SRS-ASM-003 | MUST | SYS-010, SYS-SAF-002 | UR-010 | domain/assessment | SAFETY_RULES §2 | DSF-TC-SAFETY-DATA-001 ★ | — | Not Run |
| SRS-ASM-004 | MUST | SYS-010 | UR-010 | domain/assessment; features/assessment | SR-WIN-003 | DSF-TC-ASM-001 | — | Not Run |
| SRS-ASM-005 | MUST | SYS-SAF-004 | Constraint | domain/assessment | SR-PRIORITY-001, SR-DATA-002 | DSF-TC-SAFETY-DATA-001 ★ | — | Not Run |
| SRS-ASM-006 | MUST | SYS-SAF-002 | Constraint | domain/assessment | SR-PRIORITY-002, D-006 | DSF-TC-SAFETY-DATA-001 ★, DSF-TC-DATA-004 ★ | AT-009 | Not Run |
| SRS-ASM-007 | MUST | SYS-010 | UR-010 | domain/assessment | — | DSF-TC-ASM-002 | AT-018 | Not Run |
| SRS-ASM-008 | MUST | SYS-015 | UR-015 | features/assessment | SR-AC-008 | DSF-TC-ASM-003 ★ | — | Not Run |
| SRS-ASM-009 | MUST | SYS-015 | UR-015 | features/assessment | SR-AC-008 | DSF-TC-ASM-003 ★ | AT-017 | Not Run |
| SRS-ASM-010 | MUST | SYS-010 | UR-010 | domain/assessment | SAFETY_RULES version | DSF-TC-ASM-004 | — | Not Run |
| SRS-WIN-001 | MUST | SYS-008 | UR-008 | domain/assessment | SR-WIN-001 | DSF-TC-WINDOW-001 ★ | — | Not Run |
| SRS-WIN-002 | MUST | SYS-008 | UR-008 | domain/assessment | D-003, D-009 | DSF-TC-WINDOW-002 ★ | AT-012 | Not Run |
| SRS-WIN-003 | MUST | SYS-008 | UR-008 | domain/assessment; features/assessment | SR-WIN-003 | DSF-TC-WINDOW-002 ★ | — | Not Run |
| SRS-WIN-004 | MUST | SYS-008 | UR-008 | features/assessment | D-003 | DSF-TC-WINDOW-002 ★ | AT-013 | Not Run |
| SRS-WIN-005 | MUST | SYS-SAF-002 | Constraint | domain/assessment | SR-WIN-*, SR-DATA-001, D-004 | DSF-TC-WINDOW-001 ★ | — | Not Run |
| SRS-WIN-006 | MUST | SYS-SAF-006 | Constraint | features/assessment | Gap: wording (STATUS task P00-07) | DSF-TC-FCT-004 ★ | — | Not Run |
| SRS-UI-001 | MUST | SYS-011 | UR-011 | presentation | — | DSF-TC-UI-001 | — | Not Run |
| SRS-UI-002 | MUST | SYS-NF-007 | Constraint | presentation | URS §6 (30-second target) | DSF-TC-UI-002 | — | Not Run |
| SRS-UI-003 | MUST | SYS-NF-007 | Constraint | presentation | — | DSF-TC-UI-003 | — | Not Run |
| SRS-UI-004 | MUST | SYS-010 | UR-010 | presentation | — | DSF-TC-UI-004 | — | Not Run |
| SRS-UI-005 | MUST | SYS-NF-002 | Constraint | presentation | — | DSF-TC-UI-005 | AT-010 | Not Run |
| SRS-UI-006 | MUST | SYS-011 | UR-011 | presentation | — | DSF-TC-UI-001 | — | Not Run |
| SRS-UI-007 | MUST | SYS-001 | UR-001 | presentation | — | DSF-TC-UI-006 | — | Not Run |
| SRS-DAT-001 | MUST | SYS-NF-002 | Constraint | adapters/openmeteo | DS-AC-003, DS-AC-004 | DSF-TC-DATA-003 ★, DSF-TC-DATA-004 ★ | — | Not Run |
| SRS-DAT-002 | MUST | SYS-013 | UR-013 | adapters/openmeteo; domain/weather | DS-AC-001, DS-AC-002 | DSF-TC-DATA-001, DSF-TC-DATA-002 | — | Not Run |
| SRS-DAT-003 | MUST | SYS-SAF-003 | Constraint | domain/assessment | SR-DATA-004, D-004 | DSF-TC-FRESH-001 ★ | — | Not Run |
| SRS-DAT-004 | MUST | SYS-NF-002 | Constraint | features/* | — | DSF-TC-UI-005 | AT-010 | Not Run |
| SRS-DAT-005 | MUST | SYS-SAF-003 | Constraint | infrastructure/query | SR-DATA-005, DS-AC-008, D-011 | DSF-TC-CACHE-001 ★ | AT-010 | Not Run |
| SRS-DAT-006 | SHOULD | SYS-016 | UR-016 | adapters/persistence (LocalStorage) | D-011 | DSF-TC-DAT-001 | — | Not Run |
| SRS-DAT-007 | SHOULD | SYS-016 | UR-016 | adapters/persistence (LocalStorage) | D-011 | DSF-TC-DAT-001 | — | Not Run |
| SRS-NF-001 | MUST | SYS-012 | UR-012 | deployment | TECH_STACK deployment, D-014 | DSF-TC-NF-001 ★ | AT-016 | Not Run |
| SRS-NF-002 | MUST | SYS-011 | UR-011 | presentation | — | DSF-TC-NF-002 | AT-014, AT-015 | Not Run |
| SRS-NF-003 | MUST | SYS-NF-002 | Constraint | all | — | DSF-TC-UI-005 | AT-010 | Not Run |
| SRS-NF-004 | MUST | SYS-NF-005 | Constraint | domain | ARCHITECTURE §2 | DSF-TC-NF-003 | — | Not Run |
| SRS-NF-005 | MUST | SYS-NF-006 | Constraint | adapters | ARCHITECTURE §3 | DSF-TC-NF-003 | — | Not Run |
| SRS-NF-006 | MUST | SYS-NF-004 | Constraint | all | DATA_SOURCES §7 | DSF-TC-NF-004 | — | Not Run |
| SRS-NF-007 | MUST | SYS-NF-005 | Constraint | architecture | ARCHITECTURE §3–4 | DSF-TC-NF-005 | — | Not Run |
| SRS-NF-008 | SHOULD | SYS-NF-008 | Constraint | all | 5 s provisional | DSF-TC-NF-006 | — | Not Run |
| SRS-NF-009 | MUST | SYS-NF-009 | Constraint | deployment | TECH_STACK | DSF-TC-NF-007 | — | Not Run |
| SRS-NF-010 | MUST | SYS-014 | UR-014 | all | TECH_STACK out-of-scope list | DSF-TC-NF-007 | — | Not Run |

**FUTURE (out of MVP scope, not release-blocking):** SRS-FUT-001 to SRS-FUT-013 → SYS-101 to SYS-113 → UR-101 to UR-113. No test cases until approved into scope.

## 5. SysRS requirements with no SRS child

| SysRS ID | Requirement (short) | Disposition | Verified by |
|---|---|---|---|
| SYS-SAF-001 | Assessment is not legal authorisation | Verified directly at system level | DSF-TC-ASM-003 ★ |
| SYS-NF-001 | Operates when hosting and external services are available | Verified directly at system level | DSF-TC-NF-007 (deployed smoke run) |
| SYS-NF-003 | Private deployment, no public ports | Verified directly at system level | DSF-TC-NF-001 ★ |
| SYS-NF-010 | Within approved infrastructure/data budgets | Verified directly at system level | DSF-TC-NF-007 |

Recommendation (owner choice, not required): add SRS children for these in a future SRS v1.1.

## 6. Test cases

★ = critical (D-015, 24 cases). Every case is **Not Run** unless marked.

| Test ID | Type | Verifies | Expected result | Status |
|---|---|---|---|---|
| DSF-TC-LOC-001 | E2E + manual | SRS-LOC-001, -006; AT-001, AT-002 | Location requested only after a user action and permission; on deny/unavailable, manual search still works. | Not Run |
| DSF-TC-LOC-002 | Integration + component | SRS-LOC-002–004; AT-003 | Search returns results; same-name places are distinguished by region/country; the selected place is always displayed. Empty results handled. | Not Run |
| DSF-TC-LOC-003 | Integration + E2E | SRS-LOC-005, -007 | Changing location refetches; forecast is tagged with that location and its IANA timezone. | Not Run |
| DSF-TC-WEA-001 | Integration + component | SRS-WEA-001, -002, -004 | Current conditions from the provider's current block are shown with units; unavailable fields are labelled, not zero. | Not Run |
| DSF-TC-WEA-002 | Unit + component | SRS-WEA-003 | Sunrise/sunset shown in location local time; missing values labelled unavailable. | Not Run |
| DSF-TC-WEA-003 | Component | SRS-WEA-005, -006 | Source (Open-Meteo, with attribution) and last successful retrieval time always visible. | Not Run |
| DSF-TC-WEA-004 | E2E | SRS-WEA-008 | Manual refresh refetches and updates retrieval time; failure keeps last valid data, labelled. | Not Run |
| DSF-TC-FCT-001 | Integration + unit | SRS-FCT-001, -005; AT-004; D-012 | 73 slots from floorHour(now) to floorHour(now)+72 h inclusive, tested at on-the-hour and mid-hour `now`, across a DST change; any missing slot → incomplete; extra slots ignored; elapsed slots expired. | Not Run |
| DSF-TC-FCT-002 | Component + E2E | SRS-FCT-002, -003, SRS-WND-007; AT-005 | Selecting an hour updates weather, wind-by-height and assessment for that hour. | Not Run |
| DSF-TC-FCT-003 | Unit + E2E | SRS-FCT-004, SRS-LOC-007; AT-020 | Times shown in the selected location's zone (not browser zone), including DST skipped/repeated hours. | Not Run |
| DSF-TC-FCT-004 ★ | Component + review | SRS-FCT-006, SRS-WIN-006 | Forecast limitations and "hourly suitability ≠ guaranteed continuous conditions" stated wherever windows/forecast are shown. | Not Run |
| DSF-TC-WND-001 | Integration + component | SRS-WND-001, -002; AT-006 | Speed and direction shown for 10/80/120/180 m where provided; no interpolated heights. | Not Run |
| DSF-TC-WND-002 | Unit + component | SRS-WND-003, -006 | Sustained wind and gust visually and textually distinct; direction stated as "from", degrees true. | Not Run |
| DSF-TC-WND-003 ★ | Component + review | SRS-WND-008 | No height is presented as authorised; 180 m labelled above the 120 m Open-category limit and not selectable for assessment. | Not Run |
| DSF-TC-PROFILE-001 ★ | Unit + component | SRS-DRN-003, -007; DS-AC-006 | Manufacturer facts (with source URL/date), product defaults and user limits shown and stored separately; no inferred gust rating or water resistance. | Not Run |
| DSF-TC-PROFILE-002 ★ | Unit + component | SRS-DRN-001, -002, -004; SR-PROFILE-001–004 | Neo 2 and Mini 5 Pro profiles load with their official values and sources; invalid/inverted/non-finite/relaxing limits rejected. | Not Run |
| DSF-TC-PROFILE-003 | Unit + E2E | SRS-DRN-005; AT-011 | Tightening a profile limit recalculates all slots and windows. | Not Run |
| DSF-TC-PROFILE-004 ★ | Unit | SRS-DRN-006 | No/incomplete profile → assessment incomplete ("Select a drone profile"), never Favourable. | Not Run |
| DSF-TC-ASM-001 | Unit + component | SRS-ASM-004 | Each slot result lists the rule(s) and values that produced it. | Not Run |
| DSF-TC-ASM-002 | Unit | SRS-ASM-007; AT-018 | Same inputs + rule version → identical output (run twice, deep-equal). | Not Run |
| DSF-TC-ASM-003 ★ | Component + review | SRS-ASM-008, -009, SYS-SAF-001; AT-017 | Assessment marked "meteorological guidance only" and "airspace restrictions not verified"; no text says safe/approved/legal. | Not Run |
| DSF-TC-ASM-004 | Unit + review | SRS-ASM-002, -010 | Rule set carries a version identifier matching SAFETY_RULES; it is displayed or retrievable with each result. | Not Run |
| DSF-TC-SAFETY-WIND-001 ★ | Unit | SR-WIND-001/002, SR-UNIT-001; AT-007 | Boundaries per SAFETY_RULES §9, identical in m/s and km/h. | Not Run |
| DSF-TC-SAFETY-GUST-001 ★ | Unit | SR-GUST-001/002 | Boundaries per §9. | Not Run |
| DSF-TC-SAFETY-RAIN-001 ★ | Unit | SR-RAIN-001/003, D-005, D-005b; AT-008 | 0 mm Favourable; any > 0 mm Unfavourable for both MVP profiles; a precipitation weather code with 0 mm does **not** make the slot Unfavourable (D-005b withdrawn); missing ≠ 0. | Not Run |
| DSF-TC-SAFETY-RAIN-002 ★ | Unit | SR-RAIN-002/004 | Probability boundaries per §9; missing probability → "unavailable", not Insufficient (D-006). | Not Run |
| DSF-TC-SAFETY-TEMP-001 ★ | Unit | SR-TEMP-001/002 | Boundaries per §9. | Not Run |
| DSF-TC-SAFETY-VIS-001 ★ | Unit | SR-VIS-001/002, D-006 | Boundaries per §9; missing visibility → "unavailable", not Insufficient. | Not Run |
| DSF-TC-SAFETY-STORM-001 ★ | Unit + integration | SR-STORM-001/002, D-007 | Codes 95/96/99 → Unfavourable; unknown code → Insufficient data with raw code shown. | Not Run (unblocked by D-007) |
| DSF-TC-SAFETY-ALT-001 ★ | Unit + component | SR-ALT-001–006, SRS-WND-005 | No gust invented at altitude; 80/120 m slots ≥ Caution with "gust unknown" reason; known adverse gust still Unfavourable. | Not Run |
| DSF-TC-SAFETY-DATA-001 ★ | Unit + integration | SR-DATA-001–006, SR-PRIORITY-001/002, D-006; AT-009 | Missing critical variable → Insufficient data; known Unfavourable stays visible alongside it; precedence Unfavourable > Insufficient > Caution > Favourable. | Not Run |
| DSF-TC-SAFETY-AC-001 ★ | Unit + review | SR-AC-001–009 | All SAFETY_RULES acceptance criteria verified; AC-009 is a review gate. | Not Run |
| DSF-TC-FRESH-001 ★ | Unit | SR-DATA-004, SR-STALE-001, DS-AC-007, D-004 | Age 30 min Recent; 30 min + 1 s Ageing → ≥ Caution; 120 min Ageing; 120 min + 1 s Stale → Insufficient, no windows. | Not Run |
| DSF-TC-WINDOW-001 ★ | Unit | SR-WIN-001/002, SRS-WIN-001, -005 | Expired, gapped, out-of-coverage, Insufficient or Unfavourable slots never form a window. | Not Run |
| DSF-TC-WINDOW-002 ★ | Unit + component | SRS-WIN-002–004, D-003, D-009; AT-012, AT-013 | At 10 m, ≥ 2 consecutive Favourable slots → Favourable window with start/end/status. At 80/120 m → Pilot-review window, never Favourable. 1-slot runs → no window. No favourable window → explicit message. | Not Run |
| DSF-TC-DAY-001 ★ | Unit + E2E | SR-DAY-001–005 | Filter on by default; off changes candidates only; invalid sunrise/timezone → daylight unavailable. | Not Run |
| DSF-TC-DATA-001 | Unit + integration | DS-AC-001, SRS-DAT-002 | Every record carries provider, retrieval instant, location, timezone, units, coverage. | Not Run |
| DSF-TC-DATA-002 | Unit | DS-AC-002, SRS-DAT-002 | Internal wind in m/s; display-unit change leaves assessment unchanged. | Not Run |
| DSF-TC-DATA-003 ★ | Unit + integration | DS-AC-003, SR-DATA-003, SRS-DAT-001, SRS-FCT-005 | Join on exact timestamps only; duplicate/unordered/missing timestamps → incomplete. | Not Run |
| DSF-TC-DATA-004 ★ | Unit + component | DS-AC-004, SRS-WEA-007, SRS-ASM-006, SRS-DAT-001 | Null/malformed/non-finite distinguishable from 0; critical ones prevent Favourable. | Not Run |
| DSF-TC-CACHE-001 ★ | Integration + E2E | DS-AC-008, SR-DATA-005, SRS-DAT-005, D-011; AT-010 | Invalid refresh never replaces last valid in-memory forecast; retained data labelled with age; never called live. | Not Run |
| DSF-TC-READINESS-001 | Manual + review | DS-AC-009 | D-012 coverage contract implemented, variable/null contract, browser-origin CORS evidence, Open-Meteo terms/attribution reviewed. | Not Run |
| DSF-TC-DAT-001 | E2E | SRS-DAT-006, -007 (SHOULD) | Last location, profile, units, daylight setting restored after reload; nothing else stored. | Not Run |
| DSF-TC-UI-001 | Manual + E2E | SRS-UI-001, -006 | Layout usable at phone and desktop widths; touch, mouse and keyboard navigation of forecast hours. | Not Run |
| DSF-TC-UI-002 | Manual review | SRS-UI-002; URS §6 | Location, current conditions, status and next window visible on the primary screen without navigation. | Not Run |
| DSF-TC-UI-003 | Owner review | SRS-UI-003 | Owner accepts the visual design as aviation-inspired (subjective; recorded sign-off). | Not Run |
| DSF-TC-UI-004 | Component + accessibility | SRS-UI-004 | Each status also has a text label and a distinct icon; passes with colour removed (greyscale check). | Not Run |
| DSF-TC-UI-005 | Component + E2E | SRS-UI-005, SRS-DAT-004, SRS-NF-003; AT-010 | Loading, network, timeout, HTTP/API, CORS, schema and empty states each show an understandable message; no crash. | Not Run |
| DSF-TC-UI-006 | E2E | SRS-UI-007 | Full workflow completes with no sign-up or login. | Not Run |
| DSF-TC-NF-001 ★ | Manual | SRS-NF-001, SYS-NF-003; AT-016; D-014 | Reachable over HTTPS via Tailscale Serve from a tailnet device; unreachable from outside; no public inbound ports; Tailscale Funnel off; app listener bound to localhost only. | Not Run |
| DSF-TC-NF-002 | Manual | SRS-NF-002; AT-014, AT-015 | Essential functions work on all 9 D-013 combinations: Galaxy S26 Ultra, Xiaomi Pad 7 Pro and desktop × Chrome, Firefox, Edge (versions recorded). | Not Run |
| DSF-TC-NF-003 | Review + CI | SRS-NF-004, -005 | Domain tests run with no React/browser/network; adapter tests run against fixtures in isolation. | Not Run |
| DSF-TC-NF-004 | Review | SRS-NF-006 | Only preferences listed in D-011 are stored; no device location history; no secrets in bundle/storage. | Not Run |
| DSF-TC-NF-005 | Review | SRS-NF-007 | Dependency direction per ARCHITECTURE §3 holds (lint rule or import check). | Not Run |
| DSF-TC-NF-006 | Manual | SRS-NF-008 (SHOULD) | Usable information within 5 s under recorded test conditions (provisional target). | Not Run |
| DSF-TC-NF-007 | Manual + review | SRS-NF-009, -010, SYS-NF-001, SYS-NF-010 | Runs on the Ubuntu Server home server (D-014; Caddy + Tailscale); no paid service required; smoke workflow passes when deps available. | Not Run |

## 7. Reverse index: acceptance tests → SRS → test case

| AT | SRS | Test case | Status |
|---|---|---|---|
| AT-001 | SRS-LOC-001, SRS-WEA-001 | DSF-TC-LOC-001, DSF-TC-WEA-001 | Not Run |
| AT-002 | SRS-LOC-006 | DSF-TC-LOC-001 | Not Run |
| AT-003 | SRS-LOC-002, -005 | DSF-TC-LOC-002, DSF-TC-LOC-003 | Not Run |
| AT-004 | SRS-FCT-001 | DSF-TC-FCT-001 | Not Run |
| AT-005 | SRS-FCT-002, -003, SRS-WND-007 | DSF-TC-FCT-002 | Not Run |
| AT-006 | SRS-WND-001, -002 | DSF-TC-WND-001 | Not Run |
| AT-007 | SRS-ASM-001 | DSF-TC-SAFETY-WIND-001 | Not Run |
| AT-008 | SRS-ASM-001 | DSF-TC-SAFETY-RAIN-001 | Not Run |
| AT-009 | SRS-ASM-006 | DSF-TC-SAFETY-DATA-001 | Not Run |
| AT-010 | SRS-UI-005, SRS-DAT-004, -005, SRS-NF-003 | DSF-TC-UI-005, DSF-TC-CACHE-001 | Not Run |
| AT-011 | SRS-DRN-005 | DSF-TC-PROFILE-003 | Not Run |
| AT-012 | SRS-WIN-002 | DSF-TC-WINDOW-002 | Not Run |
| AT-013 | SRS-WIN-004 | DSF-TC-WINDOW-002 | Not Run |
| AT-014 | SRS-NF-002 | DSF-TC-NF-002 | Not Run |
| AT-015 | SRS-NF-002 | DSF-TC-NF-002 | Not Run |
| AT-016 | SRS-NF-001 | DSF-TC-NF-001 | Not Run |
| AT-017 | SRS-ASM-009 | DSF-TC-ASM-003 | Not Run |
| AT-018 | SRS-ASM-007 | DSF-TC-ASM-002 | Not Run |
| AT-019 | SRS-WND-004 | — | N/A (D-002) |
| AT-020 | SRS-FCT-004, SRS-LOC-007 | DSF-TC-FCT-003 | Not Run |

## 8. Coverage summary

- MVP URS requirements: 16/16 have a SysRS child.
- SysRS MUST/SHOULD functional (SYS-001–016): 16/16 have SRS children.
- SysRS safety/non-functional: 14/18 have SRS children; 4 verified directly (§5).
- SRS MVP requirements: 76 (73 MUST, 3 SHOULD). 75 mapped to ≥ 1 test case; 1 N/A (SRS-WND-004, D-002).
- Acceptance tests: 19/20 mapped; AT-019 N/A.
- Blocked: none.
- Orphan tests: none. Every DSF-TC case links to an SRS, SysRS, SR or DS identifier.
- Execution: 0 run. Release gates: not met.

## 9. Open items affecting traceability

See `DECISIONS.md` "Open" table (O-005) and `STATUS.md`.


## Reconciliation traceability for F-001–F-008

Requirement, acceptance-test and DSF-TC identifiers in v1.3 are retained verbatim. Existing execution statuses remain Not Run; no implementation or test execution is implied by this documentation change. The following links reconcile the approved findings to existing identifiers and strategy gates:

| Finding | Existing trace links | Verification expectation / disposition |
|---|---|---|
| F-001 | SRS-ASM-003/005/006; SR-DATA-001/002/004; DSF-TC-SAFETY-DATA-001 ★, DSF-TC-FRESH-001 ★ | Stale means Insufficient/no windows; preserve known adverse findings and show stale warning. |
| F-002 | SRS-FCT-001/005; D-012; AT-004; DSF-TC-FCT-001, DSF-TC-DATA-003 ★, DSF-TC-WINDOW-001 ★ | 73 inclusive samples cover 72 elapsed hourly intervals; test rolling coverage separately; exclude expired intervals; do not extend windows. |
| F-003 | SRS-ASM-003/005/006; SYS-SAF-002/004; DSF-TC-SAFETY-DATA-001 ★ | Missing critical input gives Insufficient; valid adverse input remains Unfavourable and both findings are visible. |
| F-004 | AGENTS.md §5; TEST_STRATEGY G1/G3/G9; RTM §7 | Documentation verification checks consistency, versions and links; software verification checks required automated/static/regression evidence. |
| F-005 | SRS-NF-008; DSF-TC-NF-006 | Five seconds is recommended only; record cold/warm results and context. |
| F-006 | D-011; SRS-DAT-005/006/007; DSF-TC-CACHE-001 ★, DSF-TC-DAT-001 | App shell only, preferences only in LocalStorage, no persisted weather response; offline reload unavailable; last valid forecast may remain in memory during the session with age/provenance. |
| F-007 | AGENTS.md §2; all approved UR/SYS/SRS/AT identifiers | Preserve identifiers and baseline; amendments remain proposed until sign-off; maintain revision history and correct links. |
| F-008 | SRS-NF-001/003/009; DSF-TC-NF-001 ★; TEST_STRATEGY G8; Phase 05–07 cards | Phase 05 verifies candidate and authorizes private deployment; Phase 06 post-deploy verification/rollback; Phase 07 personal validation and acceptance. |

**Coverage limitation:** this is a document-level link reconciliation, not proof of test completeness or execution. The original TD-001 report remains absent; its summary is not counted as a run.
