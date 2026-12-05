# DroneSafeFlight Data Sources Specification

**Document ID:** DSF-DSS-001  
**Version:** 1.1 — proposed  
**Status:** Proposed for sign-off  
**Date:** 2026-12-05  
**Scope:** MVP data contracts and source handling; no implementation authorization

## Revision note

Review-1 fixes (reviews/p00-docs-review-1.md); DECISIONS.md v1.4 controls approved policy. This document remains Proposed v1.1 pending owner review.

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
| LocalStorage | User preferences only: last selected location, active profile, display units, daylight-filter setting | No location history and no weather-response persistence (D-011). |

No additional weather provider, account, credential, backend, or paid service is introduced by this specification. Browser access to Open-Meteo is subject to resolving CORS and reviewing current provider terms before public release.

## 3. Forecast request and coverage contract

The requested forecast is the selected location's current time through the next 72 hours, with any additional provider samples needed to evaluate hourly boundaries. All instants are stored and compared in UTC. The location's IANA timezone is retained for display and daylight calculations. `GMT`/`UTC` provider metadata may represent UTC; do not substitute the browser timezone.

Coverage comprises hourly slots with start time t satisfying floorHour(now) ≤ t ≤ floorHour(now) + 72 h: 73 samples spanning 72 elapsed hours, inclusive at both endpoints (D-012). Missing slots mean incomplete coverage; extra samples outside the range are ignored, and expired slots (t + 1 h ≤ now) never form windows. The domain receives now as an argument. No interpolation or fabricated samples are permitted.

For every response preserve: request time, retrieval time, requested coordinates, provider-returned coordinates if available, timezone identifier/abbreviation, requested hourly/daily fields, timestamps, units, and coverage start/end. Reject or mark incomplete missing, duplicate, non-monotonic, or unexpected timestamps under the final reviewed contract.

## 4. Normalized weather fields and provider mappings

Hourly arrays must be joined by the exact provider timestamp and validated for equal lengths. The mappings below use Open-Meteo field names. Convert at the adapter boundary; retain original request/response metadata for diagnosis where practical.

| Normalized field | Open-Meteo field | Canonical unit/type | Resolution / notes |
|---|---|---|---|
| `temperatureC` | `temperature_2m` | °C | Hourly; ambient temperature |
| `apparentTemperatureC` | `apparent_temperature` | °C | Hourly; informational only (D-006) |
| `relativeHumidityPct` | `relative_humidity_2m` | % | Hourly; informational only (D-006) |
| `dewPointC` | `dew_point_2m` | °C | Hourly; informational |
| `precipitationMm` | `precipitation` | mm per provider hourly interval | Hourly amount; do not reinterpret as rate |
| `precipitationProbabilityPct` | `precipitation_probability` | % | Hourly; probability, not measured precipitation |
| `weatherCode` | `weather_code` | WMO numeric code | Hourly; map per D-007 and `SAFETY_RULES.md` |
| `cloudCoverPct` | `cloud_cover` | % | Hourly; informational |
| `visibilityM` | `visibility` | m | Hourly; convert to km only for display/rule comparison |
| `windSpeed10mMps` | `wind_speed_10m` | m/s | Hourly sustained wind |
| `windDirection10mDeg` | `wind_direction_10m` | degrees true, 0–360 | Hourly; direction the wind blows from (SRS-WND-006) |
| `windGusts10mMps` | `wind_gusts_10m` | m/s | Hourly; 10 m gust only; critical (D-006) |
| `windSpeed{h}mMps` | `wind_speed_{h}m` | m/s | Hourly sustained wind at provider-supplied 10, 80, 120 and 180 m; assessment heights are 10, 80 and 120 m; 180 m is information-only and not selectable (D-002) |
| `windDirection{h}mDeg` | `wind_direction_{h}m` | degrees true, 0–360 | Hourly at requested height |
| `sunriseUtc`, `sunsetUtc` | daily `sunrise`, `sunset` | UTC instants | Daily; preserve provider timezone semantics and normalize to unambiguous UTC instants |

### Open-Meteo `current` block mapping (SRS-WEA-001/002)

Map returned `current` fields to normalized values using the same canonical units as hourly data. Availability is explicit: missing, null, malformed, unsupported, or non-finite values remain unavailable; never substitute or infer a value. `cloud_cover` and `visibility` are requested/mapped where available (SRS-WEA-002). Validate provider support and nullability in Phase 01.

| Normalized field | Open-Meteo `current` field | Canonical unit/type | Classification (D-006) |
|---|---|---|---|
| `temperatureC` | `temperature_2m` | °C | Critical |
| `relativeHumidityPct` | `relative_humidity_2m` | % | Informational only |
| `apparentTemperatureC` | `apparent_temperature` | °C | Informational only |
| `isDay` | `is_day` | Boolean day/night indicator | Informational only |
| `precipitationMm` | `precipitation` | mm | Critical |
| `weatherCode` | `weather_code` | WMO numeric code | Critical; map per D-007 |
| `windSpeed10mMps` | `wind_speed_10m` | m/s | Critical sustained wind at 10 m |
| `windDirection10mDeg` | `wind_direction_10m` | degrees true, 0–360 | Informational only |
| `windGusts10mMps` | `wind_gusts_10m` | m/s | Critical 10 m gust |
| `cloudCoverPct` | `cloud_cover` | % | Informational only; where available |
| `visibilityM` | `visibility` | m | Evaluated when present, not critical; where available |

Wind assessment heights are 10, 80, and 120 m; 180 m is information-only (D-002).

Open-Meteo speed fields may be requested in km/h in the provider payload; the adapter must explicitly request or convert them into canonical m/s (`km/h ÷ 3.6`). Directions remain degrees. Do not let display-unit preferences change the normalized values or assessment. For values not requested, unsupported, absent, null, malformed, or non-finite, represent the reason explicitly; never substitute zero.

The TD-001 fixtures verified only fields requested in those particular requests. Provider support and nullability for each field must be validated in Phase 01.

### Criticality of weather fields (D-006)

| Classification | Fields | Missing/invalid behavior |
|---|---|---|
| Critical | Sustained wind at selected assessment height, 10 m gust, precipitation amount, air temperature, weather code | Insufficient data for the slot; preserve a valid Unfavourable finding. |
| Evaluated when present, not critical | Precipitation probability, visibility | If missing, show unavailable; missing alone does not cause Insufficient data. |
| Informational only | Apparent temperature, humidity, dew point, cloud cover, wind direction | Show when available; these fields do not independently determine assessment status. |

## 5. Location and profile contracts
Coordinates must be finite and within latitude [-90, 90] and longitude [-180, 180]. A geocoding result should retain display name, country/region context, coordinates, provider elevation if present, and IANA timezone if present. Elevation is location context, not a substitute for flight altitude. The user's selected assessment altitude is separate.

DJI model specifications and user profile limits must remain separate fields with distinct provenance. The source record should identify model/version, URL or document, review date, units, and whether a value was directly published or entered by the user. An absent manufacturer gust rating remains absent. In particular, DJI's published wind resistance value of 12 m/s must not be represented as a gust rating unless an official source explicitly says so. Do not assume waterproofing or precipitation tolerance.

The profile contract includes `waterResistance`. For both MVP profiles its value is “None published” from the official manufacturer source and review date: DJI Neo 2, https://www.dji.com/my/neo-2/specs (2026-12-05); DJI Mini 5 Pro, https://www.dji.com/ca/mini-5-pro/specs (2026-12-05) (D-005, D-010). Any positive precipitation amount is Unfavourable for both profiles (D-005).

User profiles may add conservative limits but must not silently relax the product's provisional defaults. Invalid, internally inconsistent, or unit-ambiguous profiles must be rejected or marked unusable; do not fall back silently to a more permissive profile. Profile validation details are specified in `SAFETY_RULES.md`.

## 6. Freshness, cache, and errors

Age is calculated from `retrievedAt` to the current evaluation instant, not from model issue time, forecast valid time, or the first hourly timestamp. The approved retrieval-age bands are (D-004):

| Age | Label | Handling |
|---|---|---|
| 0–30 minutes inclusive | Recent | May be presented as recently retrieved, subject to complete/valid data |
| >30–120 minutes inclusive | Ageing | At least Caution with reason “Forecast retrieved N min ago” (D-004) |
| >120 minutes | Stale | Must not generate a recommended flight window; show stale status and refresh option |

If retrieval time is missing, invalid, or future-dated, freshness is unknown and the record cannot support a favourable assessment. Stale means >120 minutes: Insufficient data with no windows, while a known Unfavourable finding remains Unfavourable with stale warning (D-004, F-001, AD-005 pending owner review). Weather responses are memory-only; no Dexie/IndexedDB or service-worker weather cache. LocalStorage stores preferences only (D-011).

Network, timeout, provider HTTP/API error, CORS, invalid schema/unit, incomplete coverage, storage failure, and geolocation permission failure must be distinguishable to the application. An invalid incoming response must not replace the last valid in-memory forecast during the session. A retained forecast must show its source, retrieval time, and age; never describe it as live (D-011). Provider error details should be safely bounded before presentation.

## 7. Attribution, terms, and privacy

The product must provide Open-Meteo attribution as required by the provider's applicable terms and license. Because The historical TD-001 summary describes unauthenticated feasibility and observed rate-limit headers, it does not establish current terms, commercial eligibility, quotas, or service guarantees. Recheck official terms, attribution wording, and intended-use eligibility before any public deployment or commercial use. Do not rely on the observed `600/minute` header as a contractual quota.

Use only user-initiated location access. Avoid persisting precise device location absent an explicit user need. Do not store credentials or secrets in the browser. DJI facts must be linked to official published material and kept distinct from user-entered limits.

## 8. Verification evidence and known gaps

The historical TD-001 summary reports 11 PASS and 1 PARTIAL checks: forecast requests for Cork, Mont Blanc vicinity, and Mount Rainier vicinity; 72 consecutive hourly records; requested wind speeds/directions at 10/80/120/180 m; 10 m gusts; geocoding; invalid-variable HTTP 400; and UTC metadata. The partial result is browser-enforced CORS: a response header was observed but no browser `fetch` was run. The historical summary does not establish forecast accuracy, terrain-resolved accuracy, all-variable availability, exact rolling 72-hour coverage, service guarantees, or current provider terms. Measurements were single curl observations, not a sustained benchmark.

## 9. Traceable acceptance criteria

- **DS-AC-001:** Every weather record identifies provider, retrieval instant, requested location, timezone, units, and coverage.
- **DS-AC-002:** All internal wind speeds use m/s; converting display units leaves assessment inputs unchanged.
- **DS-AC-003:** Hourly fields are joined only by validated timestamps; no invented values, zeros for missing values, or interpolation are introduced.
- **DS-AC-004:** Unknown/malformed/null fields remain explicitly unavailable and are distinguishable from measured zero.
- **DS-AC-005:** Device geolocation requires browser permission and invalid coordinates are rejected.
- **DS-AC-006:** Manufacturer data and user profile limits retain separate provenance; missing gust ratings and waterproofing are never inferred.
- **DS-AC-007:** Retrieval age bands use retrieval time with exact boundaries 30 and 120 minutes as specified; stale (>120 minutes) records do not generate recommended windows.
- **DS-AC-008:** An invalid new response cannot overwrite the last valid cache entry; cached output shows age and source.
- **DS-AC-009:** Implement D-012 rolling-window semantics and validate variable requirements/nullability, browser CORS, and current provider attribution/terms before release.

## 10. Settled decisions and remaining integration work

D-002–D-012 and F-001–F-008 settle the applicable data-contract policies. Browser CORS verification is the first Phase 01 task; failure stops Phase 01. Provider terms/attribution review and field/provider validation remain integration tasks, not unresolved policy choices.

## 11. References

- Approved `TECH_STACK.md`
- Proposed `ARCHITECTURE.md`
- Approved requirements: URS.md FW-URS-001 v1.0; SysRS.md FW-SYSRS-001 v1.0; SRS.md FW-SRS-001 v1.0
- TD-001 evidence summary in `TECH_STACK.md`; original evidence remains unverified
- `SAFETY_RULES.md`
