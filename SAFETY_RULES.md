# DroneSafeFlight Safety Rules

**Document ID:** DSF-SAR-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for sign-off  
**Date:** 2026-12-04  
**Scope:** Conservative MVP weather assessment rules; not an authorization to fly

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

## 1. Purpose, authority, and limitations

This document defines proposed deterministic rules for presenting weather conditions and candidate flight windows. It is subordinate to the approved URS, SysRS, and SRS. If a rule conflicts with an approved requirement, stop and resolve the conflict; do not silently change either document. The approved decisions recorded in the referenced conversation are conservative configurable thresholds, a minimum Caution when altitude-specific gusts are unknown, an optional daylight filter enabled by default, and stale after 120 minutes.

All numerical weather thresholds in this document are **provisional conservative product defaults**, configurable within the approved profile policy. They are not certified safety limits, manufacturer limits, regulatory requirements, or a guarantee of safe flight. Weather forecasts can be wrong, especially in complex terrain. The display is decision support only. The remote pilot remains responsible for aircraft instructions, current conditions, applicable laws, airspace, site hazards, and go/no-go decisions.

DJI's published 12 m/s wind resistance (where confirmed for the selected model) is manufacturer information, not a gust rating and not a recommended operating threshold. No waterproof or precipitation tolerance is assumed. Manufacturer limits, product defaults, and user profile limits must be displayed and stored separately.

## 2. Result model

Each time slot receives one of:

- **Favourable:** all required inputs are valid and recent enough under the signed freshness policy, and every applicable check is Favourable.
- **Caution:** no known applicable condition is Unfavourable, but at least one check requires caution, including unknown altitude-specific gusts.
- **Unfavourable:** at least one known applicable condition crosses an Unfavourable threshold or indicates a thunderstorm.
- **Insufficient data:** a critical input is absent, invalid, stale, or cannot be evaluated. This is not a weather judgement and must not be rendered as Favourable.

The overall precedence is `Unfavourable > Insufficient data > Caution > Favourable` for this proposed model. Known adverse weather must remain visible even if another critical input is missing: represent both the known Unfavourable finding and the data insufficiency, with the displayed overall state at least as restrictive as either. A daylight display filter does not change weather classification.

## 3. Provisional conservative product defaults

Thresholds compare canonical values after normalization. For configurable profiles, values must be finite, unit-explicit, ordered, and internally consistent. A custom profile may tighten thresholds but must not relax these defaults in the MVP unless that capability is explicitly approved in the SRS and sign-off. Boundary comparisons are exact as shown.

| Rule ID | Input | Favourable | Caution | Unfavourable |
|---|---|---:|---:|---:|
| SR-WIND-001 | Sustained wind at selected altitude | `<20 km/h` (`<20 / 3.6 m/s`) | `20 to <30 km/h` (`20 / 3.6 to <30 / 3.6 m/s`) | `>=30 km/h` (`>=30 / 3.6 m/s`) |
| SR-GUST-001 | Surface gust at 10 m | `<25 km/h` (`<25 / 3.6 m/s`) | `25 to <35 km/h` (`25 / 3.6 to <35 / 3.6 m/s`) | `>=35 km/h` (`>=35 / 3.6 m/s`) |
| SR-RAIN-001 | Hourly precipitation amount | `0 mm` | — | `>0 mm` |
| SR-RAIN-002 | Precipitation probability | `<20%` | `20 to <60%` | `>=60%` |
| SR-TEMP-001 | Air temperature | `5 to 35 °C` inclusive | `-10 to <5 °C` or `>35 to 40 °C` inclusive | `<-10 °C` or `>40 °C` |
| SR-VIS-001 | Visibility | `>=5 km` | `2 to <5 km` | `<2 km` |
| SR-STORM-001 | Thunderstorm indication | No indication | — | Positive indication |

For wind conversions, retain sufficient precision so boundary classification is unit-independent. Display rounding must not be used for rule comparison. `Precipitation >0 mm` means any valid positive provider amount; do not introduce an undocumented tolerance. Missing values are not zero.

## 4. Altitude gust policy

- **SR-ALT-001:** Use a gust measurement only at the height represented by the source field. Open-Meteo TD-001 tested 10 m gusts; it did not establish gust values at 80, 120, or 180 m.
- **SR-ALT-002:** Do not extrapolate, interpolate, scale, or otherwise invent gusts at altitude from a 10 m gust, sustained wind, terrain, or manufacturer wind resistance.
- **SR-ALT-003:** If altitude-specific gust data is unavailable for the selected flight altitude, apply a minimum **Caution** status to the slot even when other known weather values are Favourable. Label the gust assessment as unknown, not as zero or “within limits.”
- **SR-ALT-004:** If a known, applicable gust value is Unfavourable, Unfavourable takes precedence. If the only known gust is 10 m, label it “10 m surface gust” and do not imply it describes the selected altitude.
- **SR-ALT-005:** This policy means that under the currently validated source fields, higher-altitude slots may never be Favourable. Keep that consequence visible in product review; do not weaken the rule implicitly.

## 5. Missing, invalid, stale, and conflicting inputs

- **SR-DATA-001:** Missing, null, malformed, non-finite, unsupported, or unit-ambiguous critical data yields Insufficient data for the affected slot. Do not substitute zero, carry forward a prior hour, or interpolate.
- **SR-DATA-002:** Evaluate all known conditions even when some other data is missing. A known Unfavourable condition remains Unfavourable and is not hidden by missing data.
- **SR-DATA-003:** If a required timestamp is absent, duplicated, out of order, or outside the accepted forecast coverage, do not claim a complete assessment for that slot.
- **SR-DATA-004:** Calculate age from provider retrieval time. Age `<=30 minutes` is Recent; `>30 to <=120 minutes` is Ageing; `>120 minutes` is Stale. Stale data must not produce a recommended flight window. The status effect of Ageing is an open sign-off decision; until resolved, visibly label Ageing and do not claim it is equivalent to Recent.
- **SR-DATA-005:** Invalid incoming data must not replace the last valid cached forecast. A cache entry with unknown retrieval time or invalid provenance is not eligible for Favourable assessment.
- **SR-DATA-006:** If thresholds/configuration conflict, are invalid, or cannot be interpreted, do not calculate Favourable; report Insufficient data/configuration error.

## 6. Window formation and daylight filter

A candidate window consists only of forecast slots that satisfy the signed coverage and freshness contract. A window containing any Unfavourable slot is not recommended. A window containing any Insufficient data slot is not recommended as Favourable. Caution slots may be shown as requiring pilot review; the interface must not label them safe or approved.

**SR-WIN-001:** Expired forecast periods never generate recommended windows.  
**SR-WIN-002:** Do not fill temporal gaps or extend a window beyond validated forecast coverage.  
**SR-WIN-003:** Explain the time range and the limiting conditions for every displayed candidate window.

**SR-DAY-001:** Daylight filtering is optional and enabled by default. It is a presentation/window-selection filter based on the selected location's validated sunrise/sunset and local date/timezone.  
**SR-DAY-002:** Turning the filter off does not change weather assessment, weather thresholds, or legal status.  
**SR-DAY-003:** If sunrise/sunset or the location timezone is missing or invalid while the filter is on, do not infer daylight; report the daylight-filter result as unavailable and omit affected periods from daylight-filtered candidates.  
**SR-DAY-004:** Do not imply that daylight filtering establishes legal permission to fly.

## 7. Thunderstorm interpretation

**SR-STORM-002:** A positive thunderstorm indication from an explicitly approved WMO-code mapping is Unfavourable. No thunderstorm mapping is approved by this document yet. Exact WMO codes and treatment of showers, freezing precipitation, fog, snow, and mixed codes remain open for review. Until the mapping is approved, do not claim thunderstorm detection is complete; unknown/unmapped codes must be surfaced, and any SRS-designated critical unmapped condition must yield Insufficient data.

## 8. DJI and user-defined limits

**SR-PROFILE-001:** Store and present manufacturer-published facts, provisional product defaults, and user-defined profile limits as separate sources.

**SR-PROFILE-002:** Do not convert a published DJI wind resistance figure into a gust limit or guaranteed safe operating envelope. The 12 m/s figure, when applicable, is displayed only with the official model-specific source and its original meaning.

**SR-PROFILE-003:** Do not assume any aircraft is waterproof. Positive precipitation is Unfavourable under the provisional product rule regardless of an unverified profile claim.

**SR-PROFILE-004:** Reject profiles with non-finite values, incompatible units, inverted thresholds, missing identity/provenance where required, or attempted relaxation of locked MVP defaults. Exact profile-editable fields and validation limits require sign-off.

## 9. Traceable rules and boundary examples

| Rule | Required observable behavior |
|---|---|
| SR-PRIORITY-001 | Any known Unfavourable applicable condition prevents an overall Favourable result. |
| SR-PRIORITY-002 | Missing critical data prevents Favourable; show the missing input and any known adverse findings. |
| SR-UNIT-001 | Equivalent m/s and km/h inputs classify identically; e.g., 20 km/h is Caution and 30 km/h is Unfavourable. |
| SR-WIND-002 | Sustained wind just below 20 km/h is Favourable; exactly 20 is Caution; exactly 30 is Unfavourable. |
| SR-GUST-002 | Surface gust just below 25 km/h is Favourable; exactly 25 is Caution; exactly 35 is Unfavourable. |
| SR-RAIN-003 | Exactly 0 mm is Favourable; any positive precipitation is Unfavourable. |
| SR-RAIN-004 | Probability 19.9% is Favourable; exactly 20% is Caution; exactly 60% is Unfavourable. |
| SR-TEMP-002 | Exactly -10 °C and 40 °C are Caution; just outside either bound is Unfavourable; 5 °C and 35 °C are Favourable. |
| SR-VIS-002 | Exactly 2 km is Caution; exactly 5 km is Favourable. |
| SR-ALT-006 | Unknown altitude gusts impose at least Caution even if all known values are Favourable. |
| SR-STALE-001 | Exactly 120 minutes is Ageing; any age greater than 120 minutes is Stale and cannot create a recommended window. |
| SR-DAY-005 | Disabling daylight filter changes candidate periods only, not weather status. |

## 10. Open issues and explicit assumptions

1. **SRS traceability:** approved URS/SysRS/SRS files are not present in the current workspace. Link each rule to exact approved requirement IDs before sign-off; do not invent IDs.
2. **Ageing status:** decide whether Ageing (>30 to <=120 minutes) leaves status unchanged, imposes Caution, or makes the assessment unavailable. Until decided, no Ageing assessment should be described as fully current.
3. **Window policy with altitude gust Caution:** decide how the UI presents windows that are meteorologically otherwise favourable but necessarily Caution at altitude. This proposal allows display as “Caution / pilot review required,” not as Favourable or safe.
4. **WMO mapping:** approve exact codes and semantics for thunderstorms and other critical phenomena, including unmapped codes.
5. **Threshold configurability:** approve which profiles/settings may tighten thresholds, bounds on permitted values, and whether any relaxation can ever be supported. Current conservative proposal disallows relaxation.
6. **Critical-variable set:** approved SRS must define which fields are critical. This proposal does not silently classify every informational field as a required safety input.
7. **Precipitation probability rule:** confirm product intent for `>0 mm` precipitation being Unfavourable even when probability is low or conflicting; known positive amount remains adverse under the proposed precedence.
8. **Visibility and time-window semantics:** confirm the provider's visibility field period/meaning and exact hourly alignment before treating it as a decision-critical measurement.
9. **Daylight source/timezone:** confirm UTC normalization and local-date pairing for sunrise/sunset across DST boundaries.
10. **Architecture conflict:** reconcile the agreed 120-minute stale threshold with `ARCHITECTURE.md`'s statement that freshness/stale limits are unset.
11. **Manufacturer sources:** verify exact official DJI model documentation before displaying 12 m/s or other model-specific specifications.

## 11. Proposed acceptance criteria

- **SR-AC-001:** Every rule comparison uses canonical normalized units and exact boundary operators in Section 3.
- **SR-AC-002:** The listed boundary examples in Section 9 produce the stated classifications.
- **SR-AC-003:** Known adverse conditions are never hidden by missing data; missing critical inputs never produce Favourable.
- **SR-AC-004:** Unknown altitude-specific gusts cause at least Caution and are labelled unknown; no gust is invented.
- **SR-AC-005:** Stale data (>120 minutes) and expired/out-of-coverage slots cannot produce recommended windows.
- **SR-AC-006:** Daylight filter defaults on, can be disabled, and does not alter weather classification.
- **SR-AC-007:** Manufacturer specifications, product defaults, and user profile limits remain distinguishable in provenance and presentation.
- **SR-AC-008:** No evaluation text claims legal clearance, guaranteed safety, waterproofing, or certified safety thresholds.
- **SR-AC-009:** Before implementation, open issues 1–11 are resolved or explicitly accepted as deferred with an owner and rationale.

## 12. References

- Approved URS, SysRS, and SRS (exact IDs unavailable in current workspace)
- `DATA_SOURCES.md`
- `TECH_STACK.md`
- `ARCHITECTURE.md`
- TD-001 `TECHNICAL_VALIDATION.md` capture dated 2026-12-04 (provided attachment)
- Official DJI specifications for the selected aircraft model (source must be recorded at profile selection)


## Appendix A — Proposed user-facing copy (owner approval required)

**Forecast limitations (SRS-FCT-006):** “Forecasts are estimates and may differ from conditions at your location. Check current conditions and official guidance before making a decision.”

**Hourly forecast and windows (SRS-WIN-006):** “Each result describes an hourly forecast period. Conditions can change within the hour; a displayed window does not guarantee continuous suitable conditions.”

**Decision support and airspace (SRS-ASM-008/009):** “Weather guidance only. This assessment is not permission to fly. Airspace restrictions and other legal requirements have not been checked.”

**Pilot-review window (D-003):** “Pilot review required — one or more hours have caution conditions. Review each listed reason before deciding.”

**180 m display (D-002):** “180 m wind shown for information only. It is above the 120 m EU Open-category height limit and cannot be selected as an assessment altitude.”

These strings are proposed copy, not approved requirements or flight authorization.

## Amendment disposition of prior open issues

F-001–F-003 and existing decisions D-002–D-009/D-012 resolve the previous open questions on stale/adverse precedence, ageing, window classification/minimum length, WMO code handling, threshold tightening, critical inputs, and 72-hour coverage. Apply D-007's approved mapping (95/96/99 thunderstorm; out-of-table code Insufficient data; precipitation/fog codes informational subject to other applicable rules). The rules and exact SRS parent IDs remain subject to owner review of this proposed revision.


### Appendix B — Safety rule parent traceability (proposed mapping)

These parent links preserve the existing approved SRS identifiers and correspond to the same links in `TRACEABILITY_MATRIX.md`; they do not amend requirement text.

| Safety rules | Parent approved SRS requirements |
|---|---|
| SR-WIND-001/002, SR-GUST-001/002, SR-RAIN-001–004, SR-TEMP-001/002, SR-VIS-001/002, SR-STORM-001/002, SR-PRIORITY-001/002, SR-UNIT-001 | SRS-ASM-001, SRS-ASM-005, SRS-ASM-006 |
| SR-ALT-001–006 | SRS-WND-005, SRS-WND-008, SRS-ASM-001, SRS-ASM-006 |
| SR-DATA-001–006, SR-STALE-001 | SRS-ASM-003, SRS-ASM-005, SRS-ASM-006, SRS-DAT-003/005, SRS-WIN-005 |
| SR-WIN-001–003 | SRS-WIN-001–006, SRS-FCT-001/005/006 |
| SR-DAY-001–005 | SRS-WEA-003, SRS-WIN-001–004 |
| SR-PROFILE-001–004 | SRS-DRN-001–007, SRS-ASM-001/006 |
| SR-AC-001–009 | SRS-ASM-001–010, SRS-DAT-003, SRS-WIN-001–006; see criterion-specific links above |
