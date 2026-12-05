# DroneSafeFlight Safety Rules

**Document ID:** DSF-SAR-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for sign-off  
**Date:** 2026-12-05  
**Scope:** Conservative MVP weather assessment rules; not an authorization to fly

## Revision note

Review-1 fixes (reviews/p00-docs-review-1.md); DECISIONS.md v1.4 controls approved policy. This document remains Proposed v1.1 pending owner review.

## 1. Purpose, authority, and limitations

This document defines proposed deterministic rules for presenting weather conditions and candidate flight windows. It is subordinate to the approved URS, SysRS, and SRS. If a rule conflicts with an approved requirement, stop and resolve the conflict; do not silently change either document. Decisions D-002–D-009 and D-012 set the supported assessment heights, altitude-gust caution, window rules, thresholds, daylight filter, and freshness behavior.

All numerical weather thresholds in this document are **provisional conservative product defaults**, configurable within the approved profile policy. They are not certified safety limits, manufacturer limits, regulatory requirements, or a guarantee of safe flight. Weather forecasts can be wrong, especially in complex terrain. The display is decision support only. The remote pilot remains responsible for aircraft instructions, current conditions, applicable laws, airspace, site hazards, and go/no-go decisions.

Manufacturer specifications are reference facts only (D-008, D-010). Neither MVP profile has a published water-resistance rating (D-005, D-010). Manufacturer limits, product defaults, and user profile limits must be displayed and stored separately.

## 2. Result model

Each time slot receives one of:

- **Favourable:** all required inputs are valid and recent enough under the signed freshness policy, and every applicable check is Favourable.
- **Caution:** no known applicable condition is Unfavourable, but at least one check requires caution, including unknown altitude-specific gusts.
- **Unfavourable:** at least one known applicable condition crosses an Unfavourable threshold or indicates a thunderstorm.
- **Insufficient data:** a critical input is absent, invalid, stale, or cannot be evaluated. This is not a weather judgement and must not be rendered as Favourable.

The overall precedence is `Unfavourable > Insufficient data > Caution > Favourable` (D-004, F-001, F-003; AD-005 pending owner review). A slot whose data is Stale (> 120 min) but that has a known Unfavourable finding is Unfavourable, with the reasons “Forecast stale (retrieved N min ago)” and the adverse reason both shown; no window is produced. A stale slot with no known Unfavourable finding is Insufficient data (stale) (D-004, F-001, F-003, AD-005 pending owner review). Missing critical data yields Insufficient data unless a valid input establishes Unfavourable; report both findings (F-003). A daylight display filter does not change weather classification.

## 3. Provisional conservative product defaults

Thresholds compare canonical values after normalization. For configurable profiles, values must be finite, unit-explicit, ordered, and internally consistent. A custom profile may tighten thresholds but must not relax these defaults in the MVP unless that capability is explicitly approved in the SRS and sign-off. Boundary comparisons are exact as shown.

| Rule ID | Input | Favourable | Caution | Unfavourable | Parent SRS |
|---|---|---:|---:|---:|---|
| SR-WIND-001 | Sustained wind at selected altitude | `<20 km/h` (`<20 / 3.6 m/s`) | `20 to <30 km/h` (`20 / 3.6 to <30 / 3.6 m/s`) | `>=30 km/h` (`>=30 / 3.6 m/s`) | SRS-ASM-001 |
| SR-GUST-001 | Surface gust at 10 m | `<25 km/h` (`<25 / 3.6 m/s`) | `25 to <35 km/h` (`25 / 3.6 to <35 / 3.6 m/s`) | `>=35 km/h` (`>=35 / 3.6 m/s`) | SRS-ASM-001 |
| SR-RAIN-001 | Hourly precipitation amount | `0 mm` | — | `>0 mm` | SRS-ASM-001 |
| SR-RAIN-002 | Precipitation probability | `<20%` | `20 to <60%` | `>=60%` | SRS-ASM-001 |
| SR-TEMP-001 | Air temperature | `5 to 35 °C` inclusive | `-10 to <5 °C` or `>35 to 40 °C` inclusive | `<-10 °C` or `>40 °C` | SRS-ASM-001 |
| SR-VIS-001 | Visibility | `>=5 km` | `2 to <5 km` | `<2 km` | SRS-ASM-001 |
| SR-STORM-001 | Thunderstorm indication | No indication | — | Positive indication | SRS-ASM-001 |
For wind conversions, retain sufficient precision so boundary classification is unit-independent. Display rounding must not be used for rule comparison. `Precipitation >0 mm` means any valid positive provider amount; do not introduce an undocumented tolerance. Missing values are not zero.

## 4. Altitude gust policy

- **SR-ALT-001:** Use a gust measurement only at the height represented by the source field. Open-Meteo TD-001 tested 10 m gusts; it did not establish gust values at 80, 120, or 180 m. (Parent: SRS-WND-005)
- **SR-ALT-002:** Do not extrapolate, interpolate, scale, or otherwise invent gusts at altitude from a 10 m gust, sustained wind, terrain, or manufacturer wind resistance. (Parent: SRS-WND-005)
- **SR-ALT-003:** If altitude-specific gust data is unavailable for the selected flight altitude, apply a minimum **Caution** status to the slot even when other known weather values are Favourable. Label the gust assessment as unknown, not as zero or “within limits.” (Parent: SRS-WND-005)
- **SR-ALT-004:** If a known, applicable gust value is Unfavourable, Unfavourable takes precedence. If the only known gust is 10 m, label it “10 m surface gust” and do not imply it describes the selected altitude. (Parent: SRS-WND-003)
- **SR-ALT-005:** This policy means that under the currently validated source fields, higher-altitude slots may never be Favourable. Keep that consequence visible in product review; do not weaken the rule implicitly. (Parent: — (no RTM link))

## 5. Missing, invalid, stale, and conflicting inputs

- **SR-DATA-001:** Missing, null, malformed, non-finite, unsupported, or unit-ambiguous critical data yields Insufficient data for the affected slot. Do not substitute zero, carry forward a prior hour, or interpolate. A Stale slot with a known Unfavourable finding is Unfavourable under AD-005; no window is produced. (Parent: SRS-WEA-007)
- **SR-DATA-002:** Evaluate all known conditions even when some other data is missing. A known Unfavourable condition remains Unfavourable and is not hidden by missing data. (Parent: SRS-ASM-005)
- **SR-DATA-003:** If a required timestamp is absent, duplicated, out of order, or outside the accepted forecast coverage, do not claim a complete assessment for that slot. (Parent: SRS-FCT-005)
- **SR-DATA-004:** Calculate age from provider retrieval time. Age `<=30 minutes` is Recent; `>30 to <=120 minutes` is Ageing; `>120 minutes` is Stale. Stale data must not produce a recommended flight window. Ageing (>30 and <=120 minutes) imposes at least Caution with reason “Forecast retrieved N min ago” (D-004). (Parent: SRS-DAT-003)
- **SR-DATA-005:** Invalid incoming data must not replace the last valid cached forecast. A cache entry with unknown retrieval time or invalid provenance is not eligible for Favourable assessment. (Parent: SRS-DAT-005)
- **SR-DATA-006:** If thresholds/configuration conflict, are invalid, or cannot be interpreted, do not calculate Favourable; report Insufficient data/configuration error. (Parent: SRS-DRN-006)

## 6. Window formation and daylight filter

Assessment altitudes are 10, 80 and 120 m; 180 m is information-only and not selectable (D-002). A Favourable window consists of at least two consecutive Favourable hourly slots. A Pilot-review window consists of at least two consecutive Favourable or Caution slots, includes at least one Caution, and contains no Unfavourable or Insufficient data slot (D-003, D-009). Stale slots produce no window (D-004).

**SR-WIN-001:** Expired forecast periods never generate recommended windows.   (Parent: SRS-WIN-001)
**SR-WIN-002:** Do not fill temporal gaps or extend a window beyond validated forecast coverage.   (Parent: SRS-FCT-005)
**SR-WIN-003:** Explain the time range and the limiting conditions for every displayed candidate window. (Parent: SRS-ASM-004)

**SR-DAY-001:** Daylight filtering is optional and enabled by default. It is a presentation/window-selection filter based on the selected location's validated sunrise/sunset and local date/timezone.   (Parent: — (no RTM link))
**SR-DAY-002:** Turning the filter off does not change weather assessment, weather thresholds, or legal status.   (Parent: — (no RTM link))
**SR-DAY-003:** If sunrise/sunset or the location timezone is missing or invalid while the filter is on, do not infer daylight; report the daylight-filter result as unavailable and omit affected periods from daylight-filtered candidates.   (Parent: SRS-WEA-003)
**SR-DAY-004:** Do not imply that daylight filtering establishes legal permission to fly. (Parent: — (no RTM link))

## 7. Thunderstorm interpretation

**SR-STORM-002:** WMO codes 95, 96 and 99 indicate thunderstorm and are Unfavourable (D-007). A code outside the Open-Meteo WMO table yields Insufficient data with the raw code shown. Precipitation codes 51–57, 61–67, 71–77 and 80–86, and fog codes 45 and 48, are informational; precipitation amount and visibility rules govern (D-005, D-006, D-007). (Parent: SRS-ASM-001)

## 8. DJI and user-defined limits

**SR-PROFILE-001:** Store and present manufacturer-published facts, provisional product defaults, and user-defined profile limits as separate sources. (Parent: SRS-DRN-003)

**SR-PROFILE-002:** Do not convert a published DJI wind resistance figure into a gust limit or guaranteed safe operating envelope. The 12 m/s figure, when applicable, is displayed only with the official model-specific source and its original meaning. (Parent: SRS-DRN-003)

**SR-PROFILE-003:** Do not assume any aircraft is waterproof. Positive precipitation is Unfavourable under the provisional product rule regardless of an unverified profile claim. (Parent: — (no RTM link))

**SR-PROFILE-004:** Reject profiles with non-finite values, incompatible units, inverted thresholds, missing identity/provenance where required, or attempted relaxation of locked MVP defaults. Profiles may only tighten the applicable product defaults; relaxation is not supported in the MVP (D-008). (Parent: SRS-DRN-004)

## 9. Traceable rules and boundary examples

| Rule | Required observable behavior | Parent SRS |
|---|---|---|
| SR-PRIORITY-001 | Any known Unfavourable applicable condition prevents an overall Favourable result. | SRS-ASM-005 |
| SR-PRIORITY-002 | Missing critical data prevents Favourable; show the missing input and any known adverse findings. | SRS-ASM-006 |
| SR-UNIT-001 | Equivalent m/s and km/h inputs classify identically; e.g., 20 km/h is Caution and 30 km/h is Unfavourable. | SRS-ASM-001 |
| SR-WIND-002 | Sustained wind just below 20 km/h is Favourable; exactly 20 is Caution; exactly 30 is Unfavourable. | SRS-ASM-001 |
| SR-GUST-002 | Surface gust just below 25 km/h is Favourable; exactly 25 is Caution; exactly 35 is Unfavourable. | SRS-ASM-001 |
| SR-RAIN-003 | Exactly 0 mm is Favourable; any positive precipitation is Unfavourable. | SRS-ASM-001 |
| SR-RAIN-004 | Probability 19.9% is Favourable; exactly 20% is Caution; exactly 60% is Unfavourable. | SRS-ASM-001 |
| SR-TEMP-002 | Exactly -10 °C and 40 °C are Caution; just outside either bound is Unfavourable; 5 °C and 35 °C are Favourable. | SRS-ASM-001 |
| SR-VIS-002 | Exactly 2 km is Caution; exactly 5 km is Favourable. | SRS-ASM-001 |
| SR-ALT-006 | Unknown altitude gusts impose at least Caution even if all known values are Favourable. | — (no RTM link) |
| SR-STALE-001 | Exactly 120 minutes is Ageing; any age greater than 120 minutes is Stale and cannot create a recommended window. | — (no RTM link) |
| SR-DAY-005 | Disabling daylight filter changes candidate periods only, not weather status. | — (no RTM link) |

## 10. Settled decisions and remaining evidence

Decisions D-002–D-012 settle the applicable height, ageing, window, mapping, threshold, critical-data, precipitation, coverage and profile policies. Exact SRS parent links follow TRACEABILITY_MATRIX.md §4; rules without such a link are marked “— (no RTM link)” in this document. Browser/provider validation and source evidence remain phase tasks; they do not reopen these policies.

## 11. Proposed acceptance criteria

- **SR-AC-001:** Every rule comparison uses canonical normalized units and exact boundary operators in Section 3. (Parent: SRS-ASM-002)
- **SR-AC-002:** The listed boundary examples in Section 9 produce the stated classifications. (Parent: — (no RTM link))
- **SR-AC-003:** Known adverse conditions are never hidden by missing data; missing critical inputs never produce Favourable. (Parent: — (no RTM link))
- **SR-AC-004:** Unknown altitude-specific gusts cause at least Caution and are labelled unknown; no gust is invented. (Parent: — (no RTM link))
- **SR-AC-005:** Stale data (>120 minutes) and expired/out-of-coverage slots cannot produce recommended windows. (Parent: — (no RTM link))
- **SR-AC-006:** Daylight filter defaults on, can be disabled, and does not alter weather classification. (Parent: — (no RTM link))
- **SR-AC-007:** Manufacturer specifications, product defaults, and user profile limits remain distinguishable in provenance and presentation. (Parent: — (no RTM link))
- **SR-AC-008:** No evaluation text claims legal clearance, guaranteed safety, waterproofing, or certified safety thresholds. (Parent: SRS-ASM-008, SRS-ASM-009)
- **SR-AC-009:** Before implementation, applicable policy decisions are recorded in DECISIONS.md; provider integration evidence and remaining phase tasks are recorded in the relevant evidence and status records. (Parent: — (no RTM link))

## 12. References

- Approved URS, SysRS, and SRS: URS.md FW-URS-001 v1.0; SysRS.md FW-SYSRS-001 v1.0; SRS.md FW-SRS-001 v1.0
- `DATA_SOURCES.md`
- `TECH_STACK.md`
- `ARCHITECTURE.md`
- TD-001 evidence summary in `TECH_STACK.md`; the summary remains unverified
- Official DJI specifications for the selected aircraft model (source must be recorded at profile selection)


## Appendix A — Proposed copy — owner approval required

**Forecast limitations (SRS-FCT-006):** “Forecasts are estimates and may differ from conditions at your location. Check current conditions and official guidance before making a decision.”

**Hourly forecast and windows (SRS-WIN-006):** “Each result describes an hourly forecast period. Conditions can change within the hour; a displayed window does not guarantee continuous suitable conditions.”

**Decision support and airspace (SRS-ASM-008/009):** “Meteorological guidance only — airspace restrictions not verified”

**Pilot-review window (D-003):** “Pilot review required — one or more hours have caution conditions. Review each listed reason before deciding.”

**180 m display (D-002):** “180 m wind shown for information only. It is above the 120 m EU Open-category height limit and cannot be selected as an assessment altitude.”

These strings are proposed copy, not approved requirements or flight authorization.
