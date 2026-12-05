# DroneSafeFlight Data Sources Specification

**Document ID:** DSF-DSS-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for sign-off  
**Date:** 2026-12-04  
**Scope:** MVP data contracts and source handling; no implementation authorization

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

## 1. Purpose and precedence

This document defines the external and local data inputs used by the DroneSafeFlight MVP, their normalized representation, provenance, freshness, and failure handling. It is subordinate to the approved URS, SysRS, and SRS. If this proposal conflicts with any approved requirement, that requirement takes precedence and the conflict must be recorded before implementation. The approved `TECH_STACK.md` selects Open-Meteo and the frontend-first stack. `ARCHITECTURE.md` is the proposed layer boundary; this specification does not silently amend it.

Values and mappings below are product data-contract proposals. They are not claims of forecast accuracy or aviation suitability. “Provisional conservative product default” thresholds are detailed in `SAFETY_RULES.md`; they are not certified safety limits.

## 2. MVP sources and allowed use

| Source | Data | Use and provenance |
|---|---|---|
| Open-Meteo Forecast API | Hourly weather, wind by requested height, daily sunrise/sunset | Primary forecast provider. Record provider name, request parameters, retrieval instant, response timezone, and coverage. TD-001 checked unauthenticated requests only; browser CORS remains unverified. |
| Open-Meteo Geocoding API | Place names, coordinates, country/admin context, elevation where returned, timezone where returned | Search and disambiguation. Preserve the selected result and its provider provenance; do not silently select among ambiguous same-name places. |
| Browser Geolocation API | Device-provided latitude/longitude and optional accuracy | User-initiated “current location” selection only. Permission denial/unavailability is a normal failure state. Do not retain device location unless needed for a user-selected saved location. |
| Official DJI published specifications | Manufacturer-stated model capability and limitations | Reference facts only. Record model, source URL/document, retrieval/review date, and exact wording or value. Do not infer missing ratings. |
| User-defined drone profiles | User limits and aircraft identity/notes | Local configuration, distinct from manufacturer data. Validate ranges and units; preserve profile provenance and version. |
| IndexedDB (Dexie adapter) | Optional validated forecast snapshots and custom profiles | Local persistence/cache only if enabled. Records must retain provider, retrieval time, coverage, timezone, schema version, and validation status. This source is not proof of current conditions. |

No additional weather provider, account, credential, backend, or paid service is introduced by this specification. Browser access to Open-Meteo is subject to resolving CORS and reviewing current provider terms before public release.

## 3. Forecast request and coverage contract

The requested forecast is the selected location's current time through the next 72 hours, with any additional provider samples needed to evaluate hourly boundaries. All instants are stored and compared in UTC. The location's IANA timezone is retained for display and daylight calculations. `GMT`/`UTC` provider metadata may represent UTC; do not substitute the browser timezone.

TD-001 returned 72 consecutive hourly timestamps from 2026-12-04 16:00 UTC through 2026-12-07 15:00 UTC. That is 72 samples spanning 71 elapsed hours, not proof of an exact rolling 72-hour interval for arbitrary request times. The approved endpoint-inclusivity, edge-buffer, and window-selection semantics remain open. Until resolved, a response must not be claimed to cover a complete rolling 72-hour interval merely because it contains 72 samples. No interpolation or fabricated samples are permitted.

For every response preserve: request time, retrieval time, requested coordinates, provider-returned coordinates if available, timezone identifier/abbreviation, requested hourly/daily fields, timestamps, units, and coverage start/end. Reject or mark incomplete missing, duplicate, non-monotonic, or unexpected timestamps under the final reviewed contract.

## 4. Normalized weather fields and provider mappings

Hourly arrays must be joined by the exact provider timestamp and validated for equal lengths. The mappings below use Open-Meteo field names. Convert at the adapter boundary; retain original request/response metadata for diagnosis where practical.

| Normalized field | Open-Meteo field | Canonical unit/type | Resolution / notes |
|---|---|---|---|
| `temperatureC` | `temperature_2m` | °C | Hourly; ambient temperature |
| `apparentTemperatureC` | `apparent_temperature` | °C | Hourly; informational unless SRS explicitly makes it decision-critical |
| `relativeHumidityPct` | `relative_humidity_2m` | % | Hourly; informational unless SRS says otherwise |
| `dewPointC` | `dew_point_2m` | °C | Hourly; informational |
| `precipitationMm` | `precipitation` | mm per provider hourly interval | Hourly amount; do not reinterpret as rate |
| `precipitationProbabilityPct` | `precipitation_probability` | % | Hourly; probability, not measured precipitation |
| `weatherCode` | `weather_code` | WMO numeric code | Hourly; exact code-to-condition policy remains open in `SAFETY_RULES.md` |
| `cloudCoverPct` | `cloud_cover` | % | Hourly; informational |
| `visibilityM` | `visibility` | m | Hourly; convert to km only for display/rule comparison |
| `windSpeed10mMps` | `wind_speed_10m` | m/s | Hourly sustained wind |
| `windDirection10mDeg` | `wind_direction_10m` | degrees true, 0–360 | Hourly |
| `windGusts10mMps` | `wind_gusts_10m` | m/s | Hourly; 10 m gust only |
| `windSpeed{h}mMps` | `wind_speed_{h}m` | m/s | Hourly sustained wind at each explicitly requested supported height; tested heights: 10, 80, 120, 180 m |
| `windDirection{h}mDeg` | `wind_direction_{h}m` | degrees true, 0–360 | Hourly at requested height |
| `sunriseUtc`, `sunsetUtc` | daily `sunrise`, `sunset` | UTC instants | Daily; preserve provider timezone semantics and normalize to unambiguous UTC instants |

Open-Meteo speed fields may be requested in km/h in the provider payload; the adapter must explicitly request or convert them into canonical m/s (`km/h ÷ 3.6`). Directions remain degrees. Do not let display-unit preferences change the normalized values or assessment. For values not requested, unsupported, absent, null, malformed, or non-finite, represent the reason explicitly; never substitute zero.

The TD-001 fixtures verified the fields requested in those particular requests. They do not prove all listed fields are available and non-null for every location/hour. Relative humidity was absent from two fixtures because it was not requested. Full-variable validation remains pending.

## 5. Location and profile contracts

Coordinates must be finite and within latitude [-90, 90] and longitude [-180, 180]. A geocoding result should retain display name, country/region context, coordinates, provider elevation if present, and IANA timezone if present. Elevation is location context, not a substitute for flight altitude. The user's selected assessment altitude is separate.

DJI model specifications and user profile limits must remain separate fields with distinct provenance. The source record should identify model/version, URL or document, review date, units, and whether a value was directly published or entered by the user. An absent manufacturer gust rating remains absent. In particular, DJI's published wind resistance value of 12 m/s must not be represented as a gust rating unless an official source explicitly says so. Do not assume waterproofing or precipitation tolerance.

User profiles may add conservative limits but must not silently relax the product's provisional defaults. Invalid, internally inconsistent, or unit-ambiguous profiles must be rejected or marked unusable; do not fall back silently to a more permissive profile. Profile validation details and open policy are referenced in `SAFETY_RULES.md`.

## 6. Freshness, cache, and errors

Age is calculated from `retrievedAt` to the current evaluation instant, not from model issue time, forecast valid time, or the first hourly timestamp. The proposed retrieval-age bands are:

| Age | Label | Handling |
|---|---|---|
| 0–30 minutes inclusive | Recent | May be presented as recently retrieved, subject to complete/valid data |
| >30–120 minutes inclusive | Ageing | Must be visibly labelled ageing; whether it changes assessment status is an open sign-off decision |
| >120 minutes | Stale | Must not generate a recommended flight window; show stale status and refresh option |

If retrieval time is missing, invalid, or in the future beyond an agreed clock-skew tolerance, freshness is unknown and the record cannot support a favourable assessment. The 120-minute threshold is an approved product decision from the referenced conversation; cache retention, refetch cadence, and whether a stale snapshot may be shown for context remain distinct decisions. This proposal conflicts with `ARCHITECTURE.md`'s statement that freshness/stale limits are not set there; reconcile by updating the architecture during document review rather than silently overriding it.

Network, timeout, provider HTTP/API error, CORS, invalid schema/unit, incomplete coverage, storage failure, and geolocation permission failure must be distinguishable to the application. An invalid incoming response must not replace the last valid cached snapshot. A cached record is usable only if schema-valid, provenance-complete, and within the approved age/coverage policy. Never describe a cached forecast as live. Provider error details should be safely bounded before presentation.

## 7. Attribution, terms, and privacy

The product must provide Open-Meteo attribution as required by the provider's applicable terms and license. Because TD-001 only demonstrates unauthenticated feasibility and observed rate-limit headers, it does not establish current terms, commercial eligibility, quotas, or service guarantees. Recheck official terms, attribution wording, and intended-use eligibility before any public deployment or commercial use. Do not rely on the observed `600/minute` header as a contractual quota.

Use only user-initiated location access. Avoid persisting precise device location absent an explicit user need. Do not store credentials or secrets in the browser. DJI facts must be linked to official published material and kept distinct from user-entered limits.

## 8. Verification evidence and known gaps

TD-001 captured 11 PASS and 1 PARTIAL checks: forecast requests for Cork, Mont Blanc vicinity, and Mount Rainier vicinity; 72 consecutive hourly records; requested wind speeds/directions at 10/80/120/180 m; 10 m gusts; geocoding; invalid-variable HTTP 400; and UTC metadata. The partial result is browser-enforced CORS: a response header was observed but no browser `fetch` was run. The report does not establish forecast accuracy, terrain-resolved accuracy, all-variable availability, exact rolling 72-hour coverage, service guarantees, or current provider terms. Measurements were single curl observations, not a sustained benchmark.

## 9. Traceable acceptance criteria

- **DS-AC-001:** Every weather record identifies provider, retrieval instant, requested location, timezone, units, and coverage.
- **DS-AC-002:** All internal wind speeds use m/s; converting display units leaves assessment inputs unchanged.
- **DS-AC-003:** Hourly fields are joined only by validated timestamps; no invented values, zeros for missing values, or interpolation are introduced.
- **DS-AC-004:** Unknown/malformed/null fields remain explicitly unavailable and are distinguishable from measured zero.
- **DS-AC-005:** Device geolocation requires browser permission and invalid coordinates are rejected.
- **DS-AC-006:** Manufacturer data and user profile limits retain separate provenance; missing gust ratings and waterproofing are never inferred.
- **DS-AC-007:** Retrieval age bands use retrieval time with exact boundaries 30 and 120 minutes as specified; stale (>120 minutes) records do not generate recommended windows.
- **DS-AC-008:** An invalid new response cannot overwrite the last valid cache entry; cached output shows age and source.
- **DS-AC-009:** Before implementation, resolve rolling-window semantics, variable requirements/nullability, browser CORS, and current provider attribution/terms.

## 10. Open sign-off issues

1. Reconcile this 120-minute stale policy with the approved/proposed architecture's unset freshness statement.
2. Decide whether the ageing band (>30 to <=120 minutes) changes assessment status or is display-only.
3. Decide exact rolling 72-hour boundary, endpoint inclusivity, and provider buffer strategy.
4. Confirm which fields are critical under the approved SRS and whether optional fields can be omitted without making the assessment unavailable.
5. Complete validation of every required field, unit, null behavior, and timestamp across locations and hours.
6. Verify browser-enforced CORS in the intended app origin.
7. Confirm Open-Meteo current attribution/terms and intended-use eligibility before public release.
8. Confirm official DJI model-specific references and wording for any manufacturer specification shown.

## 11. References

- Approved `TECH_STACK.md`
- Proposed `ARCHITECTURE.md`
- Approved URS, SysRS, and SRS (not present in the current workspace at drafting time; exact requirement IDs should be cross-linked at sign-off)
- `TECHNICAL_VALIDATION.md`, TD-001 capture dated 2026-12-04 (provided attachment; not present in the current workspace)
- `SAFETY_RULES.md`


## Reconciled data contract (proposed v1.1)

For the `current` block used by SRS-WEA-001, map Open-Meteo current fields using the same normalized units and explicit availability handling as the hourly contract: `temperature_2m` → `temperatureC` (°C); `relative_humidity_2m` → `relativeHumidityPct` (%); `apparent_temperature` → `apparentTemperatureC` (°C); `is_day` → day/night indicator; `precipitation` → `precipitationMm` (mm); `weather_code` → `weatherCode` (WMO code); `wind_speed_10m` → `windSpeed10mMps` (m/s after explicit conversion); `wind_direction_10m` → `windDirection10mDeg`; `wind_gusts_10m` → `windGusts10mMps`. Validate provider support and nullability in browser integration; never infer a missing value.

Wind direction is the direction the wind blows **from**, in degrees true on the provider's 0–360 convention (SRS-WND-006). The exact provider parameter set is checked at integration; display-unit preferences do not change normalized values.

Coverage is exactly 73 hourly sample timestamps from `floorHour(now)` through `floorHour(now) + 72 h`, inclusive. The horizon spans 72 elapsed hourly intervals. Validate complete requested rolling coverage separately; missing slots remain missing. Expired slots (`t + 1 h <= now`) do not contribute to windows. Never extend a window past validated coverage.

Freshness: Recent through 30 minutes inclusive; Ageing strictly over 30 through 120 minutes inclusive and imposes at least Caution; Stale strictly over 120 minutes is Insufficient data, preserves known adverse findings, and produces no windows. Weather responses are memory-only; no Dexie/IndexedDB or service-worker weather cache. LocalStorage is preferences only. On a failed refresh, retain the last valid in-memory response during the current session with source, retrieval time and age. Offline reload states that forecast data is unavailable.

Replace earlier “open sign-off” statements in this file: D-002 through D-012 and F-001–F-008 settle the policy questions they address. The listed decisions and this proposed data-contract amendment do not establish provider-wide support or raw TD-001 evidence.
