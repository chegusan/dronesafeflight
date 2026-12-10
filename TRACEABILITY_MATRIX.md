# DroneSafeFlight Requirements Traceability Matrix

**Document ID:** DSF-RTM-001  
**Version:** 1.4 — proposed amendment  
**Status:** Proposed for review — not approved  
**Date:** 2026-12-05  
**Supersedes:** v1.1. v1.2 applies DSF-DEC-001 v1.1: D-012 unblocks FCT-001/AT-004; D-005b withdrawn; second profile is DJI Mini 5 Pro.  
**Revision note:** review-1 fixes (reviews/p00-docs-review-1.md); document version remains v1.4.
**Naming note:** Requirement IDs keep their FlightWeather-era prefixes (`UR-`, `SYS-`, `SRS-`, `AT-`). They are never renumbered.

## 1. Chain and sources

`UR → SYS → SRS → module → data/safety rule or decision → test case → evidence`

| Source | Identity | Status |
|---|---|---|
| URS | FW-URS-001 v1.0 | Approved 2026-12-05 |
| SysRS | FW-SYSRS-001 v1.0 | Approved 2026-12-05 |
| SRS | FW-SRS-001 v1.0 | Approved 2026-12-05 |
| Decisions | DSF-DEC-001 v1.4 | Approved 2026-12-05 |
| Data sources | DSF-DSS-001 v1.1 | Proposed |
| Safety rules | DSF-SAR-001 v1.1 | Proposed |
| Architecture | ARCHITECTURE.md v1.1 | Proposed; module names below are candidates |
| Test strategy | DSF-TS-001 v1.1 | Proposed |
| TD-001 | Historical summary only; underlying evidence unverified | Summary notes browser CORS partial |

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
| SRS-LOC-001 | MUST | SYS-002 | UR-002 | features/locations | DS-AC-005 | DSF-TC-LOC-001 | AT-001 | Partial — E2E Pass (P05 2026-12-10, 08c7d74); manual device permission prompt Not Run (owner device check) |
| SRS-LOC-002 | MUST | SYS-003 | UR-003 | features/locations; adapters/openmeteo | — | DSF-TC-LOC-002 | AT-003 | Pass — fixture search, empty result and subsequent search E2E |
| SRS-LOC-003 | MUST | SYS-003 | UR-003 | features/locations | DS-AC-005 | DSF-TC-LOC-002 | — | Pass — selection displayed; empty result handled |
| SRS-LOC-004 | MUST | SYS-003 | UR-003 | features/locations | — | DSF-TC-LOC-002 | — | Pass — same-name options display region/country |
| SRS-LOC-005 | MUST | SYS-004 | UR-004 | features/locations; features/forecast | — | DSF-TC-LOC-003 | AT-003 | Pass — selected place coordinates observed on mocked forecast request |
| SRS-LOC-006 | MUST | SYS-002 | UR-002 | features/locations | DS-AC-005 | DSF-TC-LOC-001 | AT-002 | Partial — E2E denial/manual fallback Pass (P05 2026-12-10, 08c7d74); manual device permission Not Run (owner device check) |
| SRS-LOC-007 | MUST | SYS-005 | UR-005 | domain/location; adapters/openmeteo | DS-AC-001 | DSF-TC-LOC-003, DSF-TC-FCT-003 | AT-020 | Pass — timezone selected/displayed and DST skipped-hour E2E passed |
| SRS-WEA-001 | MUST | SYS-004 | UR-004 | adapters/openmeteo; features/forecast | DATA_SOURCES §4 current mapping | DSF-TC-WEA-001 | AT-001 | Pass — current readings display with units and missing visibility unavailable |
| SRS-WEA-002 | MUST | SYS-004, SYS-006 | UR-004, UR-006 | features/forecast | DS-AC-004 | DSF-TC-WEA-001 | — | Pass — current weather values and units displayed |
| SRS-WEA-003 | MUST | SYS-004 | UR-004 | features/forecast | SR-DAY-003 | DSF-TC-WEA-002 | — | Pass — DSF-TC-WEA-002 E2E (P05 2026-12-10, 08c7d74); defect P05-D1 (not displayed) fixed in 08c7d74 |
| SRS-WEA-004 | MUST | SYS-004 | UR-004 | features/forecast | DS-AC-002 | DSF-TC-WEA-001 | — | Pass — absent visibility reads Unavailable |
| SRS-WEA-005 | MUST | SYS-013 | UR-013 | features/forecast | DS-AC-001 | DSF-TC-WEA-003 | — | Pass — attribution link and retrieval time E2E asserted |
| SRS-WEA-006 | MUST | SYS-013 | UR-013 | features/forecast | DS-AC-007 | DSF-TC-WEA-003, DSF-TC-FRESH-001 | — | Pass — retrieval age shown E2E; freshness unit remains Pass |
| SRS-WEA-007 | MUST | SYS-013 | UR-013 | adapters/openmeteo; features/forecast | DS-AC-004, SR-DATA-001 | DSF-TC-DATA-004 ★ | — | Pass — DSF-TC-DATA-004 unit + Unavailable E2E (P05 2026-12-10, 08c7d74) |
| SRS-WEA-008 | MUST | SYS-004 | UR-004 | features/forecast | — | DSF-TC-WEA-004 | — | Pass — refresh retention, attribution, retrieval time and age asserted |
| SRS-FCT-001 | MUST | SYS-005 | UR-005 | adapters/openmeteo; domain/weather | DS-AC-009, D-012 | DSF-TC-FCT-001 | AT-004 | Pass — unit coverage; integration half Not Run — Phase 03 |
| SRS-FCT-002 | MUST | SYS-005 | UR-005 | features/forecast | — | DSF-TC-FCT-002 | AT-005 | Pass — E2E timeline selection and hour detail/wind update passed |
| SRS-FCT-003 | MUST | SYS-005 | UR-005 | features/forecast | — | DSF-TC-FCT-002 | AT-005 | Pass — E2E timeline selection and hour detail/wind update passed |
| SRS-FCT-004 | MUST | SYS-005 | UR-005 | shared/time; features/forecast | DS-AC-001 | DSF-TC-FCT-003 | AT-020 | Pass — location-zone and DST skipped-hour E2E + unit passed |
| SRS-FCT-005 | MUST | SYS-013 | UR-013 | domain/weather; features/forecast | DS-AC-003, SR-DATA-003, SR-WIN-002, D-012 | DSF-TC-FCT-001, DSF-TC-DATA-003 ★ | — | Pass — unit coverage and missing-slot dashboard banner E2E asserted |
| SRS-FCT-006 | MUST | SYS-SAF-006 | Constraint | features/forecast | SAFETY_RULES Appendix A proposed copy | DSF-TC-FCT-004 ★ | — | Pass — DSF-TC-FCT-004 E2E (P05 2026-12-10, 08c7d74) |
| SRS-WND-001 | MUST | SYS-007 | UR-007 | features/wind | D-002 | DSF-TC-WND-001 | AT-006 | Pass — 10/80/120/180 m wind-by-height E2E passed |
| SRS-WND-002 | MUST | SYS-007 | UR-007 | features/wind | D-002 | DSF-TC-WND-001 | AT-006 | Pass — 10/80/120/180 m wind-by-height E2E passed |
| SRS-WND-003 | MUST | SYS-006 | UR-006 | features/wind | SR-ALT-004 | DSF-TC-WND-002 | — | Pass — sustained wind, surface gust and direction convention E2E passed |
| SRS-WND-004 | MUST | SYS-007 | UR-007 | — | D-002 | — | AT-019 | **N/A (D-002: no interpolation)** |
| SRS-WND-005 | MUST | SYS-SAF-008 | Constraint | domain/assessment; features/wind | SR-ALT-001–003 | DSF-TC-SAFETY-ALT-001 ★ | — | Pass — DSF-TC-SAFETY-ALT-001 unit + E2E (P05 2026-12-10, 08c7d74) |
| SRS-WND-006 | MUST | SYS-006 | UR-006 | adapters/openmeteo; features/wind | Direction "from", degrees true (DATA_SOURCES §4) | DSF-TC-WND-002 | — | Pass — sustained wind, surface gust and direction convention E2E passed |
| SRS-WND-007 | MUST | SYS-007 | UR-007 | features/wind | — | DSF-TC-FCT-002 | AT-005 | Pass — E2E timeline selection and hour detail/wind update passed |
| SRS-WND-008 | MUST | SYS-SAF-007 | Constraint | features/wind | D-002 | DSF-TC-WND-003 ★ | — | Pass — DSF-TC-WND-003 review + copy scans (P05 2026-12-10, 08c7d74) |
| SRS-DRN-001 | MUST | SYS-009 | UR-009 | domain/drone; features/settings | D-010 | DSF-TC-PROFILE-002 ★ | — | Pass — DSF-TC-PROFILE-002 unit + E2E (P05 2026-12-10, 08c7d74) |
| SRS-DRN-002 | MUST | SYS-009 | UR-009 | domain/drone | SR-PROFILE-001, D-005, D-010 | DSF-TC-PROFILE-002 ★ | — | Pass — DSF-TC-PROFILE-002 unit + E2E (P05 2026-12-10, 08c7d74) |
| SRS-DRN-003 | MUST | SYS-SAF-005 | Constraint | domain/drone; features/settings | SR-PROFILE-001/002, DS-AC-006 | DSF-TC-PROFILE-001 ★ | — | Pass — DSF-TC-PROFILE-001 unit + E2E (P05 2026-12-10, 08c7d74) |
| SRS-DRN-004 | MUST | SYS-009 | UR-009 | domain/drone | SR-PROFILE-004, D-008 | DSF-TC-PROFILE-002 ★ | — | Pass — DSF-TC-PROFILE-002 unit + E2E (P05 2026-12-10, 08c7d74) |
| SRS-DRN-005 | MUST | SYS-010 | UR-010 | features/assessment | D-008 | DSF-TC-PROFILE-003 | AT-011 | Pass — unit; E2E half Not Run — Phase 03 |
| SRS-DRN-006 | MUST | SYS-SAF-002 | Constraint | domain/assessment | SR-DATA-006, D-010 | DSF-TC-PROFILE-004 ★ | — | Pass — unit |
| SRS-DRN-007 | MUST | SYS-SAF-005 | Constraint | domain/drone | SR-PROFILE-002, DS-AC-006, D-010 | DSF-TC-PROFILE-001 ★ | — | Pass — DSF-TC-PROFILE-001 E2E source links (P05 2026-12-10, 08c7d74) |
| SRS-ASM-001 | MUST | SYS-010 | UR-010 | domain/assessment | SR-WIND/GUST/RAIN/TEMP/VIS/STORM, D-008 | DSF-TC-SAFETY-WIND-001 ★, -GUST-001 ★, -RAIN-001 ★, -RAIN-002 ★, -TEMP-001 ★, -VIS-001 ★, -STORM-001 ★ | AT-007, AT-008 | Pass — DSF-TC-SAFETY-* unit (P05 2026-12-10, 08c7d74) |
| SRS-ASM-002 | MUST | SYS-010 | UR-010 | domain/assessment | SR-AC-001 | DSF-TC-ASM-004, DSF-TC-SAFETY-AC-001 ★ | — | Pass — DSF-TC-ASM-004, DSF-TC-SAFETY-AC-001 unit + review (P05 2026-12-10, 08c7d74) |
| SRS-ASM-003 | MUST | SYS-010, SYS-SAF-002 | UR-010 | domain/assessment | SAFETY_RULES §2 | DSF-TC-SAFETY-DATA-001 ★ | — | Pass — DSF-TC-SAFETY-DATA-001 unit (P05 2026-12-10, 08c7d74) |
| SRS-ASM-004 | MUST | SYS-010 | UR-010 | domain/assessment; features/assessment | SR-WIN-003 | DSF-TC-ASM-001 | — | Pass — DSF-TC-ASM-001 unit + hour-detail reasons E2E (P05 2026-12-10, 08c7d74) |
| SRS-ASM-005 | MUST | SYS-SAF-004 | Constraint | domain/assessment | SR-PRIORITY-001, SR-DATA-002 | DSF-TC-SAFETY-DATA-001 ★ | — | Pass — DSF-TC-SAFETY-DATA-001 unit (P05 2026-12-10, 08c7d74) |
| SRS-ASM-006 | MUST | SYS-SAF-002 | Constraint | domain/assessment | SR-PRIORITY-002, D-006 | DSF-TC-SAFETY-DATA-001 ★, DSF-TC-DATA-004 ★ | AT-009 | Pass — DSF-TC-SAFETY-DATA-001, DSF-TC-DATA-004 unit (P05 2026-12-10, 08c7d74) |
| SRS-ASM-007 | MUST | SYS-010 | UR-010 | domain/assessment | — | DSF-TC-ASM-002 | AT-018 | Pass — unit |
| SRS-ASM-008 | MUST | SYS-015 | UR-015 | features/assessment | SR-AC-008 | DSF-TC-ASM-003 ★ | — | Pass — guidance rendered and forbidden-word E2E/unit scans passed |
| SRS-ASM-009 | MUST | SYS-015 | UR-015 | features/assessment | SR-AC-008 | DSF-TC-ASM-003 ★ | AT-017 | Pass — guidance rendered and forbidden-word E2E/unit scans passed |
| SRS-ASM-010 | MUST | SYS-010 | UR-010 | domain/assessment | SAFETY_RULES version | DSF-TC-ASM-004 | — | Pass — unit version |
| SRS-WIN-001 | MUST | SYS-008 | UR-008 | domain/assessment | SR-WIN-001 | DSF-TC-WINDOW-001 ★ | — | Pass — unit |
| SRS-WIN-002 | MUST | SYS-008 | UR-008 | domain/assessment | D-003, D-009 | DSF-TC-WINDOW-002 ★ | AT-012 | Pass — unit; component half Not Run — Phase 03 |
| SRS-WIN-003 | MUST | SYS-008 | UR-008 | domain/assessment; features/assessment | SR-WIN-003 | DSF-TC-WINDOW-002 ★ | — | Pass — unit; component half Not Run — Phase 03 |
| SRS-WIN-004 | MUST | SYS-008 | UR-008 | features/assessment | D-003 | DSF-TC-WINDOW-002 ★ | AT-013 | Pass — unit; component half Not Run — Phase 03 |
| SRS-WIN-005 | MUST | SYS-SAF-002 | Constraint | domain/assessment | SR-WIN-*, SR-DATA-001, D-004 | DSF-TC-WINDOW-001 ★ | — | Pass — unit |
| SRS-WIN-006 | MUST | SYS-SAF-006 | Constraint | features/assessment | Proposed forecast/hourly copy in SAFETY_RULES Appendix A | DSF-TC-FCT-004 ★ | — | Pass — DSF-TC-FCT-004 E2E (P05 2026-12-10, 08c7d74) |
| SRS-UI-001 | MUST | SYS-011 | UR-011 | presentation | — | DSF-TC-UI-001 | — | Partial — DSF-TC-UI-001 E2E 390/820/1280 + touch Pass (P05 2026-12-10, 08c7d74); physical devices Not Run |
| SRS-UI-002 | MUST | SYS-NF-007 | Constraint | presentation | URS §6 (30-second target) | DSF-TC-UI-002 | — | Pass — DSF-TC-UI-002 review of primary screen captures (P05 2026-12-10, 08c7d74) |
| SRS-UI-003 | MUST | SYS-NF-007 | Constraint | presentation | — | DSF-TC-UI-003 | — | Pass — DSF-TC-UI-003 owner accepted design direction 2026-12-08 (STATUS.md) |
| SRS-UI-004 | MUST | SYS-010 | UR-010 | presentation | — | DSF-TC-UI-004 | — | Pass — grayscale screenshot captured & verified (TEST_EVIDENCE/2026-12-06_DSF-TC-UI-004_grayscale.png) |
| SRS-UI-005 | MUST | SYS-NF-002 | Constraint | presentation | — | DSF-TC-UI-005 | AT-010 | Pass — HTTP, network, schema, provider, timeout messages; search usable |
| SRS-UI-006 | MUST | SYS-011 | UR-011 | presentation | — | DSF-TC-UI-001 | — | Partial — DSF-TC-UI-001 keyboard/mouse/touch E2E Pass (P05 2026-12-10, 08c7d74); physical devices Not Run |
| SRS-UI-007 | MUST | SYS-001 | UR-001 | presentation | — | DSF-TC-UI-006 | — | Pass — no account creation/sign-up/login prompts in workflow |
| SRS-DAT-001 | MUST | SYS-NF-002 | Constraint | adapters/openmeteo | DS-AC-003, DS-AC-004 | DSF-TC-DATA-003 ★, DSF-TC-DATA-004 ★ | — | Pass — DSF-TC-DATA-003/004 unit (P05 2026-12-10, 08c7d74) |
| SRS-DAT-002 | MUST | SYS-013 | UR-013 | adapters/openmeteo; domain/weather | DS-AC-001, DS-AC-002 | DSF-TC-DATA-001, DSF-TC-DATA-002 | — | Pass — DSF-TC-DATA-001/002 unit + unit-invariance E2E (P05 2026-12-10, 08c7d74) |
| SRS-DAT-003 | MUST | SYS-SAF-003 | Constraint | domain/assessment | SR-DATA-004, D-004 | DSF-TC-FRESH-001 ★ | — | Pass — DSF-TC-FRESH-001 unit + forecast-age E2E (P05 2026-12-10, 08c7d74) |
| SRS-DAT-004 | MUST | SYS-NF-002 | Constraint | features/* | — | DSF-TC-UI-005 | AT-010 | Pass — each forecast error kind is understandable and recoverable |
| SRS-DAT-005 | MUST | SYS-SAF-003 | Constraint | infrastructure/query | SR-DATA-005, DS-AC-008, D-011 | DSF-TC-CACHE-001 ★ | AT-010 | Pass — offline refresh retention & offline SW shell reload verified |
| SRS-DAT-006 | SHOULD | SYS-016 | UR-016 | adapters/persistence (LocalStorage) | D-011 | DSF-TC-DAT-001 | — | Pass — LocalStorage preference persistence & reload E2E passed |
| SRS-DAT-007 | SHOULD | SYS-016 | UR-016 | adapters/persistence (LocalStorage) | D-011 | DSF-TC-DAT-001 | — | Pass — LocalStorage preference persistence & reload E2E passed |
| SRS-NF-001 | MUST | SYS-012 | UR-012 | deployment | TECH_STACK deployment, D-014 | DSF-TC-NF-001 ★ | AT-016 | N/A — superseded by D-017 (public static HTTPS on Vercel); HTTPS/HSTS checked at deploy |
| SRS-NF-002 | MUST | SYS-011 | UR-011 | presentation | — | DSF-TC-NF-002 | AT-014, AT-015 | Not Run — owner device/browser matrix (D-013) pending |
| SRS-NF-003 | MUST | SYS-NF-002 | Constraint | all | — | DSF-TC-UI-005 | AT-010 | Pass — UI error states recover without crash |
| SRS-NF-004 | MUST | SYS-NF-005 | Constraint | domain | ARCHITECTURE §2 | DSF-TC-NF-003 | — | Pass — DSF-TC-NF-003 review: domain has no React/browser/network/clock imports (P05 2026-12-10, 08c7d74) |
| SRS-NF-005 | MUST | SYS-NF-006 | Constraint | adapters | ARCHITECTURE §3 | DSF-TC-NF-003 | — | Pass — DSF-TC-NF-003 adapter tests run on fixtures in isolation (P05 2026-12-10, 08c7d74) |
| SRS-NF-006 | MUST | SYS-NF-004 | Constraint | all | DATA_SOURCES §7 | DSF-TC-NF-004 | — | Pass — DSF-TC-NF-004 review + DAT-001 E2E; geolocation rounded to 2 dp (P05 2026-12-10, 08c7d74) |
| SRS-NF-007 | MUST | SYS-NF-005 | Constraint | architecture | ARCHITECTURE §3–4 | DSF-TC-NF-005 | — | Pass — DSF-TC-NF-005 import-direction review (P05 2026-12-10, 08c7d74) |
| SRS-NF-008 | SHOULD | SYS-NF-008 | Constraint | all | 5 s provisional | DSF-TC-NF-006 | — | Not Run — DSF-TC-NF-006 timing measured at deploy |
| SRS-NF-009 | MUST | SYS-NF-009 | Constraint | deployment | TECH_STACK | DSF-TC-NF-007 | — | N/A — superseded by D-017 (Vercel replaces personal-server host) |
| SRS-NF-010 | MUST | SYS-014 | UR-014 | all | TECH_STACK out-of-scope list | DSF-TC-NF-007 | — | Pass — DSF-TC-NF-007 review: Open-Meteo, OSM tiles, Vercel Hobby all free, no paid service (P05 2026-12-10, 08c7d74) |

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
| DSF-TC-LOC-001 | E2E + manual | SRS-LOC-001, -006; AT-001, AT-002 | Location requested only after a user action and permission; on deny/unavailable, manual search still works. | Partial — all E2E behavior Pass; manual permission half Not Run |
| DSF-TC-LOC-002 | Integration + component | SRS-LOC-002–004; AT-003 | Search returns results; same-name places are distinguished by region/country; the selected place is always displayed. Empty results handled. | Pass — search, same-name distinction, empty result, recovery, selection |
| DSF-TC-LOC-003 | Integration + E2E | SRS-LOC-005, -007 | Changing location refetches; forecast is tagged with that location and its IANA timezone. | Pass — coordinate refetch, timezone and out-of-order response regression E2E |
| DSF-TC-WEA-001 | Integration + component | SRS-WEA-001, -002, -004 | Current conditions from the provider's current block are shown with units; unavailable fields are labelled, not zero. | Pass — current units and absent visibility assertion |
| DSF-TC-WEA-002 | Unit + component | SRS-WEA-003 | Sunrise/sunset shown in location local time; missing values labelled unavailable. | Pass — E2E sunrise/sunset local time + Unavailable (P05 2026-12-10, 08c7d74); first authoring run failed (test used route.fetch to live network), corrected |
| DSF-TC-WEA-003 | Component | SRS-WEA-005, -006 | Source (Open-Meteo, with attribution) and last successful retrieval time always visible. | Pass — link, retrieval time and age asserted |
| DSF-TC-WEA-004 | E2E | SRS-WEA-008 | Manual refresh refetches and updates retrieval time; failure keeps last valid data, labelled. | Pass — second request, HTTP 500, retained data and provenance asserted |
| DSF-TC-FCT-001 | Integration + unit | SRS-FCT-001, -005; AT-004; D-012 | 73 slots from floorHour(now) to floorHour(now)+72 h inclusive, tested at on-the-hour and mid-hour `now`, across a DST change; any missing slot → incomplete; extra slots ignored; elapsed slots expired. | Partial — unit coverage and dashboard incomplete-coverage E2E Pass; DST timeline integration in P03-B |
| DSF-TC-FCT-002 | Component + E2E | SRS-FCT-002, -003, SRS-WND-007; AT-005 | Selecting an hour updates weather, wind-by-height and assessment for that hour. | Pass — E2E timeline/hour/wind/limit assertions passed (22/22 E2E) |
| DSF-TC-FCT-003 | Unit + E2E | SRS-FCT-004, SRS-LOC-007; AT-020 | Times shown in the selected location's zone (not browser zone), including DST skipped/repeated hours. | Pass — DST skipped-hour 28 Mar 2027 01:00 E2E and unit tests passed |
| DSF-TC-FCT-004 ★ | Component + review | SRS-FCT-006, SRS-WIN-006 | Forecast limitations and "hourly suitability ≠ guaranteed continuous conditions" stated wherever windows/forecast are shown. | Pass — limitation and hourly-continuity copy asserted E2E (P05 2026-12-10, 08c7d74) |
| DSF-TC-WND-001 | Integration + component | SRS-WND-001, -002; AT-006 | Speed and direction shown for 10/80/120/180 m where provided; no interpolated heights. | Pass — E2E timeline/hour/wind/limit assertions passed (22/22 E2E) |
| DSF-TC-WND-002 | Unit + component | SRS-WND-003, -006 | Sustained wind and gust visually and textually distinct; direction stated as "from", degrees true. | Pass — E2E timeline/hour/wind/limit assertions passed (22/22 E2E) |
| DSF-TC-WND-003 ★ | Component + review | SRS-WND-008 | No height is presented as authorised; 180 m labelled above the 120 m Open-category limit and not selectable for assessment. | Pass — review: 180 m info-only copy, altitude select 10/80/120 only (E2E), forbidden-word scans (P05 2026-12-10, 08c7d74) |
| DSF-TC-PROFILE-001 ★ | Unit + component | SRS-DRN-003, -007; DS-AC-006 | Manufacturer facts (with source URL/date), product defaults and user limits shown and stored separately; no inferred gust rating or water resistance. | Pass — unit and E2E facts/defaults/user-limits separation passed |
| DSF-TC-PROFILE-002 ★ | Unit + component | SRS-DRN-001, -002, -004; SR-PROFILE-001–004 | Neo 2 and Mini 5 Pro profiles load with their official values and sources; invalid/inverted/non-finite/relaxing limits rejected. | Pass — unit and E2E profile loading and invalid-limit rejection passed |
| DSF-TC-PROFILE-003 | Unit + E2E | SRS-DRN-005; AT-011 | Tightening a profile limit recalculates all slots and windows. | Pass — unit and E2E tightening-limit recalculation passed |
| DSF-TC-PROFILE-004 ★ | Unit | SRS-DRN-006 | No/incomplete profile → assessment incomplete ("Select a drone profile"), never Favourable. | Pass — unit |
| DSF-TC-ASM-001 | Unit + component | SRS-ASM-004 | Each slot result lists the rule(s) and values that produced it. | Pass — unit reason metadata; component half Not Run — Phase 03 |
| DSF-TC-ASM-002 | Unit | SRS-ASM-007; AT-018 | Same inputs + rule version → identical output (run twice, deep-equal). | Pass — unit |
| DSF-TC-ASM-003 ★ | Component + review | SRS-ASM-008, -009, SYS-SAF-001; AT-017 | Assessment marked "meteorological guidance only" and "airspace restrictions not verified"; no text says safe/approved/legal. | Pass — guidance rendered and forbidden-word E2E/unit scans passed |
| DSF-TC-ASM-004 | Unit + review | SRS-ASM-002, -010 | Rule set carries a version identifier matching SAFETY_RULES; it is displayed or retrievable with each result. | Pass — unit version; rulesetVersion retrievable on every Assessment (review) (P05 2026-12-10, 08c7d74) |
| DSF-TC-SAFETY-WIND-001 ★ | Unit | SR-WIND-001/002, SR-UNIT-001; AT-007 | Boundaries per SAFETY_RULES §9, identical in m/s and km/h. | Pass — unit; component half Not Run — Phase 03 |
| DSF-TC-SAFETY-GUST-001 ★ | Unit | SR-GUST-001/002 | Boundaries per §9. | Pass — unit |
| DSF-TC-SAFETY-RAIN-001 ★ | Unit | SR-RAIN-001/003, D-005, D-005b; AT-008 | 0 mm Favourable; any > 0 mm Unfavourable for both MVP profiles; a precipitation weather code with 0 mm does **not** make the slot Unfavourable (D-005b withdrawn); missing ≠ 0. | Pass — unit |
| DSF-TC-SAFETY-RAIN-002 ★ | Unit | SR-RAIN-002/004 | Probability boundaries per §9; missing probability → "unavailable", not Insufficient (D-006). | Pass — unit |
| DSF-TC-SAFETY-TEMP-001 ★ | Unit | SR-TEMP-001/002 | Boundaries per §9. | Pass — unit |
| DSF-TC-SAFETY-VIS-001 ★ | Unit | SR-VIS-001/002, D-006 | Boundaries per §9; missing visibility → "unavailable", not Insufficient. | Pass — unit |
| DSF-TC-SAFETY-STORM-001 ★ | Unit + integration | SR-STORM-001/002, D-007 | Codes 95/96/99 → Unfavourable; unknown code → Insufficient data with raw code shown. | Pass — unit; integration/component half Not Run — Phase 03 |
| DSF-TC-SAFETY-ALT-001 ★ | Unit + component | SR-ALT-001–006, SRS-WND-005 | No gust invented at altitude; 80/120 m slots ≥ Caution with "gust unknown" reason; known adverse gust still Unfavourable. | Pass — unit and E2E 120 m unknown-gust checks passed |
| DSF-TC-SAFETY-DATA-001 ★ | Unit + integration | SR-DATA-001–006, SR-PRIORITY-001/002, D-006; AT-009 | Missing critical variable → Insufficient data; known Unfavourable stays visible alongside it; precedence Unfavourable > Insufficient > Caution > Favourable. | Pass — unit; integration half Not Run — Phase 03 |
| DSF-TC-SAFETY-AC-001 ★ | Unit + review | SR-AC-001–009 | All SAFETY_RULES acceptance criteria verified; AC-009 is a review gate. | Pass — SR-AC-001–009 each mapped to passing unit/E2E tests or DECISIONS review (P05 2026-12-10, 08c7d74) |
| DSF-TC-FRESH-001 ★ | Unit | SR-DATA-004, SR-STALE-001, DS-AC-007, D-004 | Age 30 min Recent; 30 min + 1 s Ageing → ≥ Caution; 120 min Ageing; 120 min + 1 s Stale → Insufficient, no windows. | Pass — unit |
| DSF-TC-WINDOW-001 ★ | Unit | SR-WIN-001/002, SRS-WIN-001, -005 | Expired, gapped, out-of-coverage, Insufficient or Unfavourable slots never form a window. | Pass — unit |
| DSF-TC-WINDOW-002 ★ | Unit + component | SRS-WIN-002–004, D-003, D-009; AT-012, AT-013 | At 10 m, ≥ 2 consecutive Favourable slots → Favourable window with start/end/status. At 80/120 m → Pilot-review window, never Favourable. 1-slot runs → no window. No favourable window → explicit message. | Pass — unit and E2E 10 m favourable & 120 m pilot-review window checks passed |
| DSF-TC-DAY-001 ★ | Unit + E2E | SR-DAY-001–005 | Filter on by default; off changes candidates only; invalid sunrise/timezone → daylight unavailable. | Pass — unit and E2E daylight-filter toggle passed |
| DSF-TC-DATA-001 | Unit + integration | DS-AC-001, SRS-DAT-002 | Every record carries provider, retrieval instant, location, timezone, units, coverage. | Pass — P01-B adapter tests; see `TEST_EVIDENCE/2026-12-06_DSF-TC-DATA-001-002_LOC-002_1.md` |
| DSF-TC-DATA-002 | Unit | DS-AC-002, SRS-DAT-002 | Internal wind in m/s; display-unit change leaves assessment unchanged. | Pass — display-unit selector and status invariance E2E/unit passed |
| DSF-TC-DATA-003 ★ | Unit + integration | DS-AC-003, SR-DATA-003, SRS-DAT-001, SRS-FCT-005 | Join on exact timestamps only; duplicate/unordered/missing timestamps → incomplete. | Pass — P01-B adapter tests; see `TEST_EVIDENCE/2026-12-06_DSF-TC-DATA-003_1.md` |
| DSF-TC-DATA-004 ★ | Unit + component | DS-AC-004, SRS-WEA-007, SRS-ASM-006, SRS-DAT-001 | Null/malformed/non-finite distinguishable from 0; critical ones prevent Favourable. | Pass — P01-B adapter representation tests; assessment effect deferred to Phase 02; see `TEST_EVIDENCE/2026-12-06_DSF-TC-DATA-004_1.md` |
| DSF-TC-CACHE-001 ★ | Integration + E2E | DS-AC-008, SR-DATA-005, SRS-DAT-005, D-011; AT-010 | Invalid refresh never replaces last valid in-memory forecast; retained data labelled with age; never called live. | Pass — offline refresh retention + live SW `vite preview` offline reload verified (0 weather values) |
| DSF-TC-READINESS-001 | Manual + review | DS-AC-009 | D-012 coverage contract implemented, variable/null contract, browser-origin CORS evidence, Open-Meteo terms/attribution reviewed. | Pass — P01-A browser evidence plus P01-B adapter contract; see `TEST_EVIDENCE/2026-12-06_DSF-TC-DATA-001-002_LOC-002_1.md` |
| DSF-TC-DAT-001 | E2E | SRS-DAT-006, -007 (SHOULD) | Last location, profile, units, daylight setting restored after reload; nothing else stored. | Pass — preferences restored across reload; no forecast/history in LocalStorage |
| DSF-TC-UI-001 | Manual + E2E | SRS-UI-001, -006 | Layout usable at phone and desktop widths; touch, mouse and keyboard navigation of forecast hours. | Partial — E2E 390/820/1280, keyboard and touch Pass (P05 2026-12-10, 08c7d74); physical-device checks Not Run |
| DSF-TC-UI-002 | Manual review | SRS-UI-002; URS §6 | Location, current conditions, status and next window visible on the primary screen without navigation. | Pass — review of design/build/polish-390/1280 captures: location, current conditions, status and windows on primary screen (P05 2026-12-10, 08c7d74) |
| DSF-TC-UI-003 | Owner review | SRS-UI-003 | Owner accepts the visual design as aviation-inspired (subjective; recorded sign-off). | Pass — owner accepted glassy TV-weather-map direction 2026-12-08 |
| DSF-TC-UI-004 | Component + accessibility | SRS-UI-004 | Each status also has a text label and a distinct icon; passes with colour removed (greyscale check). | Pass — grayscale screenshot captured & verified (TEST_EVIDENCE/2026-12-06_DSF-TC-UI-004_grayscale.png) |
| DSF-TC-UI-005 | Component + E2E | SRS-UI-005, SRS-DAT-004, SRS-NF-003; AT-010 | Loading, network, timeout, HTTP/API, CORS, schema and empty states each show an understandable message; no crash. | Pass — HTTP 500, abort/network, invalid JSON, provider error and 10 s timeout; search usable after each |
| DSF-TC-UI-006 | E2E | SRS-UI-007 | Full workflow completes with no sign-up or login. | Pass — completed mocked workflow contains no account prompts |
| DSF-TC-NF-001 ★ | Manual | SRS-NF-001, SYS-NF-003; AT-016; D-014 | Reachable over HTTPS via Tailscale Serve from a tailnet device; unreachable from outside; no public inbound ports; Tailscale Funnel off; app listener bound to localhost only. | N/A — superseded by D-017 public static deployment; replaced by deploy header/HTTPS check |
| DSF-TC-NF-002 | Manual | SRS-NF-002; AT-014, AT-015 | Essential functions work on all 9 D-013 combinations: Galaxy S26 Ultra, Xiaomi Pad 7 Pro and desktop × Chrome, Firefox, Edge (versions recorded). | Not Run — owner device/browser matrix pending |
| DSF-TC-NF-003 | Review + CI | SRS-NF-004, -005 | Domain tests run with no React/browser/network; adapter tests run against fixtures in isolation. | Pass — domain imports only domain modules; adapters tested on fixtures (P05 2026-12-10, 08c7d74) |
| DSF-TC-NF-004 | Review | SRS-NF-006 | Only preferences listed in D-011 are stored; no device location history; no secrets in bundle/storage. | Pass — only dsf.preferences.v1 (4 fields) stored; no history; no secrets in dist grep (P05 2026-12-10, 08c7d74) |
| DSF-TC-NF-005 | Review | SRS-NF-007 | Dependency direction per ARCHITECTURE §3 holds (lint rule or import check). | Pass — no domain→adapters/ui or adapters→ui imports in production code (P05 2026-12-10, 08c7d74) |
| DSF-TC-NF-006 | Manual | SRS-NF-008 (SHOULD) | Usable information within 5 s under recorded test conditions (provisional target). | Not Run — timing to be recorded on deployed build |
| DSF-TC-NF-007 | Manual + review | SRS-NF-009, -010, SYS-NF-001, SYS-NF-010 | Runs on the Ubuntu Server home server (D-014; Caddy + Tailscale); no paid service required; smoke workflow passes when deps available. | Partial — no paid service Pass (P05 2026-12-10, 08c7d74); home-server half N/A (D-017) |

## 7. Reverse index: acceptance tests → SRS → test case

| AT | SRS | Test case | Status |
|---|---|---|---|
| AT-001 | SRS-LOC-001, SRS-WEA-001 | DSF-TC-LOC-001, DSF-TC-WEA-001 | Partial — browser E2E component halves Pass; manual half Not Run |
| AT-002 | SRS-LOC-006 | DSF-TC-LOC-001 | Partial — denial/manual fallback E2E Pass; manual permission half Not Run |
| AT-003 | SRS-LOC-002, -005 | DSF-TC-LOC-002, DSF-TC-LOC-003 | Pass — search, selection, coordinate refetch and out-of-order regression E2E |
| AT-004 | SRS-FCT-001 | DSF-TC-FCT-001 | Pass — unit |
| AT-005 | SRS-FCT-002, -003, SRS-WND-007 | DSF-TC-FCT-002 | Pass — E2E timeline selection and hour detail passed |
| AT-006 | SRS-WND-001, -002 | DSF-TC-WND-001 | Pass — E2E wind-by-height passed |
| AT-007 | SRS-ASM-001 | DSF-TC-SAFETY-WIND-001 | Not Run |
| AT-008 | SRS-ASM-001 | DSF-TC-SAFETY-RAIN-001 | Not Run |
| AT-009 | SRS-ASM-006 | DSF-TC-SAFETY-DATA-001 | Not Run |
| AT-010 | SRS-UI-005, SRS-DAT-004, -005, SRS-NF-003 | DSF-TC-UI-005, DSF-TC-CACHE-001 | Pass — UI-005 and CACHE-001 E2E + SW offline reload verified |
| AT-011 | SRS-DRN-005 | DSF-TC-PROFILE-003 | Pass — unit |
| AT-012 | SRS-WIN-002 | DSF-TC-WINDOW-002 | Pass — unit |
| AT-013 | SRS-WIN-004 | DSF-TC-WINDOW-002 | Pass — E2E pilot-review and no-favourable-window checks passed |
| AT-014 | SRS-NF-002 | DSF-TC-NF-002 | Not Run |
| AT-015 | SRS-NF-002 | DSF-TC-NF-002 | Not Run |
| AT-016 | SRS-NF-001 | DSF-TC-NF-001 | Not Run |
| AT-017 | SRS-ASM-009 | DSF-TC-ASM-003 | Pass — E2E guidance and forbidden-word scan passed |
| AT-018 | SRS-ASM-007 | DSF-TC-ASM-002 | Pass — unit |
| AT-019 | SRS-WND-004 | — | N/A (D-002) |
| AT-020 | SRS-FCT-004, SRS-LOC-007 | DSF-TC-FCT-003 | Pass — E2E location-zone and DST skipped-hour passed |

## 8. Coverage summary

- MVP URS requirements: 16/16 have a SysRS child.
- SysRS MUST/SHOULD functional (SYS-001–016): 16/16 have SRS children.
- SysRS safety/non-functional: 14/18 have SRS children; 4 verified directly (§5).
- SRS MVP requirements: 76 (73 MUST, 3 SHOULD). 75 mapped to ≥ 1 test case; 1 N/A (SRS-WND-004, D-002).
- Acceptance tests: 19/20 mapped; AT-019 N/A.
- Blocked: none.
- Orphan tests: none. Every DSF-TC case links to an SRS, SysRS, SR or DS identifier.
- Execution (P05 2026-12-10, 08c7d74): 42 unit + 31 E2E Pass. Remaining: owner device/browser matrix (NF-002, UI-001/006, LOC-001/006 permission), deploy timing (NF-006). NF-001/NF-009 N/A per D-017. Release gate: automated part met; manual device checks pending.

## 9. Open items affecting traceability

See `DECISIONS.md` "Open" table (O-005) and `STATUS.md`.


## Reconciliation traceability for F-001–F-008

Requirement, acceptance-test and DSF-TC identifiers are retained verbatim; RTM version remains v1.4. Existing execution statuses remain Not Run; no implementation or test execution is implied by this documentation change. The following links reconcile the approved findings to existing identifiers and strategy gates:

| Finding | Existing trace links | Verification expectation / disposition |
|---|---|---|
| F-001 | SRS-ASM-003/005/006; SR-DATA-001/002/004; DSF-TC-SAFETY-DATA-001 ★, DSF-TC-FRESH-001 ★ | Stale means Insufficient/no windows; preserve known adverse findings and show stale warning. |
| F-002 | SRS-FCT-001/005; D-012; AT-004; DSF-TC-FCT-001, DSF-TC-DATA-003 ★, DSF-TC-WINDOW-001 ★ | 73 inclusive samples cover 72 elapsed hourly intervals; test rolling coverage separately; exclude expired intervals; do not extend windows. |
| F-003 | SRS-ASM-003/005/006; SYS-SAF-002/004; DSF-TC-SAFETY-DATA-001 ★ | Missing critical input gives Insufficient; valid adverse input remains Unfavourable and both findings are visible. |
| F-004 | AGENTS.md §8 (reconciliation verification); TEST_STRATEGY G1/G3/G9; RTM §7 | Documentation verification checks consistency, versions and links; software verification checks required automated/static/regression evidence. |
| F-005 | SRS-NF-008; DSF-TC-NF-006 | Five seconds is recommended only; record cold/warm results and context. |
| F-006 | D-011; SRS-DAT-005/006/007; DSF-TC-CACHE-001 ★, DSF-TC-DAT-001 | App shell only, preferences only in LocalStorage, no persisted weather response; offline reload unavailable; last valid forecast may remain in memory during the session with age/provenance. |
| F-007 | AGENTS.md §2; all approved UR/SYS/SRS/AT identifiers | Preserve identifiers and baseline; amendments remain proposed until sign-off; maintain revision history and correct links. |
| F-008 | SRS-NF-001/003/009; DSF-TC-NF-001 ★; TEST_STRATEGY G8; Phase 05–07 cards | Phase 05 verifies candidate and authorizes private deployment; Phase 06 post-deploy verification/rollback; Phase 07 personal validation and acceptance. |

**Coverage limitation:** this is a document-level link reconciliation, not proof of test completeness or execution. The original TD-001 report remains absent; its summary is not counted as a run.
