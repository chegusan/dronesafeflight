# Phase 01 plan — Weather data integration

Status: DRAFT — cross-vendor plan review pending. Gate: Phase 00 signed off (STATUS.md).
Author: Hermes / Anthropic / Claude Opus 5.5. Implementer: Polly → `codex` (OpenAI). Verifier: Polly → `claude_code` (Anthropic) + Hermes review.
Sources: IMPLEMENTATION_PLAN.md "Phase 01 — Weather data integration"; DATA_SOURCES.md; DECISIONS D-002, D-004, D-006, D-011, D-012; SRS-WEA-*, SRS-LOC-*, SRS-FCT-005, SRS-DAT-*; RTM DSF-TC-DATA-001…004, DSF-TC-LOC-002, DSF-TC-READINESS-001.

## Probed provider facts (Hermes, 2026-12-05, curl from the dev host)

- `GET https://api.open-meteo.com/v1/forecast?...&timezone=auto&timeformat=unixtime&wind_speed_unit=ms&forecast_hours=73&forecast_days=4` for Cork returned exactly 73 hourly epochs from `floorHour(now)` to `+72 h`, `hourly_units.wind_speed_10m = "m/s"`, `timezone = "Europe/Dublin"`, `current` with `time`, `interval: 900` and every requested field incl. `visibility`, `daily.sunrise/sunset` as epochs. `forecast_days=4` is needed so `daily` covers the 72 h.
- With `Origin: http://localhost:5173` the API answers `access-control-allow-origin: *` (curl only — the browser `fetch` evidence is still required, P01-A).
- Geocoding `search?name=Cork&count=…` returns `id, name, latitude, longitude, elevation, timezone, country, country_code, admin1`; same-name places differ by `admin1`/`country`.
- `timezone=auto` in a half-hour-offset zone (Asia/Kolkata) puts the hourly grid on :30 UTC → coverage check fails there (AD-007: accepted, fails safe).

## Contracts (binding — the executor must not change shapes without a plan amendment)

```ts
// src/domain/weather/types.ts  (types only; domain rules: no React/browser/network/clock/storage)
export type MissingReason = 'absent' | 'null' | 'malformed'; // non-finite or non-number → 'malformed'
export type Reading = { ok: true; value: number } | { ok: false; reason: MissingReason };
export const WIND_HEIGHTS_M = [10, 80, 120, 180] as const; // 180 = information only (D-002)
export type WindHeightM = (typeof WIND_HEIGHTS_M)[number];

export interface HourlySlot {
  time: number; // slot start, epoch ms UTC
  temperatureC: Reading; apparentTemperatureC: Reading; relativeHumidityPct: Reading; dewPointC: Reading;
  precipitationMm: Reading; precipitationProbabilityPct: Reading; weatherCode: Reading;
  cloudCoverPct: Reading; visibilityM: Reading;
  windSpeedMps: Record<WindHeightM, Reading>; windDirectionDeg: Record<WindHeightM, Reading>;
  windGusts10mMps: Reading; // gusts exist only at 10 m (D-002)
}
export interface CurrentConditions { time: number; intervalS: number; isDay: Reading; temperatureC: Reading;
  relativeHumidityPct: Reading; apparentTemperatureC: Reading; precipitationMm: Reading; weatherCode: Reading;
  cloudCoverPct: Reading; visibilityM: Reading; windSpeed10mMps: Reading; windDirection10mDeg: Reading; windGusts10mMps: Reading }
export type CoverageProblem =
  | { kind: 'missing'; time: number } | { kind: 'duplicate'; time: number }
  | { kind: 'unexpected'; time: number } | { kind: 'unordered' };
export interface Coverage { start: number; end: number; expectedSlots: 73; complete: boolean; problems: CoverageProblem[] }
export interface Forecast {
  provider: 'Open-Meteo'; requestUrl: string; retrievedAt: number; // epoch ms
  location: Location; timezone: string; utcOffsetSeconds: number;
  units: Record<string, string>; // provider hourly_units, verified (see units rule)
  coverage: Coverage; current: CurrentConditions | null; hourly: HourlySlot[];
  daily: { date: number; sunrise: Reading; sunset: Reading }[];
}
// src/domain/location/types.ts
export interface Location { name: string; latitude: number; longitude: number; country?: string; admin1?: string;
  timezone?: string; elevationM?: number; source: 'geocoding' | 'device'; providerId?: number }
export function isValidCoordinate(lat: number, lon: number): boolean; // finite, [-90,90], [-180,180]
```

```ts
// src/adapters/openmeteo/errors.ts
export type ProviderError = { kind: 'network' | 'timeout' | 'http' | 'provider' | 'schema' | 'units' | 'invalid-input'; message: string; status?: number };
// message ≤ 200 chars. 'network' includes browser CORS failures (indistinguishable from JS, AD-008).
export type Result<T> = { ok: true; value: T } | { ok: false; error: ProviderError };
```

Adapter functions (`src/adapters/openmeteo/forecast.ts`, `geocoding.ts`):
- `buildForecastUrl(location): string` — the probed query above, fields exactly as DATA_SOURCES §4 / `current` block.
- `parseForecast(json: unknown, ctx: { location: Location; retrievedAt: number; requestUrl: string }): Result<Forecast>` — pure.
- `fetchForecast(location, deps = { fetch, now: Date.now, timeoutMs: 10_000 }): Promise<Result<Forecast>>` — `AbortSignal.timeout`; `retrievedAt = deps.now()` after the body is read.
- `searchPlaces(query, deps = { fetch, timeoutMs: 10_000 }): Promise<Result<Location[]>>` — trimmed empty query → `{ ok: true, value: [] }` without a request; `count=10`, `language=en`; missing `results` → `[]`; each result validated (invalid coordinate → dropped); `source: 'geocoding'`.

Rules the tests pin:
1. Zod validates the envelope (types, `hourly.time` array of integers, every requested hourly/daily array present and the SAME length as its `time`; length mismatch → `schema`). Individual values are mapped leniently to `Reading`: key missing → `absent`, `null` → `null`, non-number or non-finite → `malformed`. Never zero-filled, never interpolated (DS-AC-003/004, SRS-WEA-007).
2. Units: `hourly_units` must be `°C`, `%`, `mm`, `m`, `m/s`, `°`, `wmo code` for the respective fields; any other unit → `units` error, whole response rejected (DS-AC-002). No conversion code — the request asks for m/s.
3. Coverage (D-012, rule uses `retrievedAt`, not render time): expected grid = `floorHour(retrievedAt) + k·3600 s`, k = 0…72. `complete` only if hourly epochs equal that grid exactly. Duplicates: both copies are excluded from `hourly` and reported; unexpected (off-grid) epochs excluded and reported; out-of-order input reported once as `unordered`, slots sorted; missing grid points reported, no slot fabricated.
4. Provider error body `{ error: true, reason }` → `provider` with the reason truncated to 200 chars; non-2xx → `http` with status; fetch reject → `network`; abort by timeout → `timeout`; invalid input coordinate → `invalid-input`, no request.
5. Domain layer guard (ESLint, `src/domain/**`): no imports of `react*`, no `fetch`, `window`, `document`, `navigator`, `localStorage`, `sessionStorage`, `Date.now`, `new Date()` with no args.

## Packets

### P01-A — Scaffold, lint boundary, browser CORS evidence
Files (new): `package.json` (extend: scripts `dev`, `build`, `typecheck`=`tsc -b --noEmit`, `lint`=`eslint .`, `format`, `test`=`vitest run`, `test:e2e`=`playwright test`), `package-lock.json`, `index.html`, `vite.config.ts`, `tsconfig*.json` (strict, `noUncheckedIndexedAccess`), `eslint.config.js` (typescript-eslint recommended + react-hooks + rule 5), `.prettierrc`, `src/main.tsx` + `src/App.tsx` (one line: app name + "Meteorological guidance only — airspace restrictions not verified"), `playwright.config.ts` (chromium, `webServer: npm run dev`), `e2e/cors.spec.ts`, `TEST_EVIDENCE/<date>_DSF-TC-READINESS-001_1.md`.
Deps (pre-approved list only): react, react-dom, vite, @vitejs/plugin-react, typescript, vitest, zod, eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals, prettier, @playwright/test (+ `npx playwright install chromium`). NOT now: Tailwind, Testing Library, Workbox (first consumer is Phase 03/04).
`e2e/cors.spec.ts`: from the Vite origin, `page.evaluate(fetch(...))` the forecast URL (Cork, public landmark) and a geocoding search; assert HTTP 200, JSON parsed, `hourly.time.length === 73`. Record origin, browser + version, UTC date-time, request URLs, result in the evidence file, plus the Open-Meteo terms/attribution review (https://open-meteo.com/en/terms, licence page: record the attribution text required and non-commercial use limits as read on that date).
Gate: `npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e` all exit 0. A lint self-test: a throwaway file in `src/domain/` using `fetch` must fail lint (run, quote, delete).
Commit: `chore(P01-A): scaffold Vite+React+TS, domain lint boundary, browser CORS check (DSF-TC-READINESS-001)`.

### P01-B — Forecast + geocoding adapters (TDD)
Files (new): `src/domain/weather/types.ts`, `src/domain/location/types.ts` (+ `isValidCoordinate`), `src/adapters/openmeteo/{errors,forecast,geocoding}.ts`, colocated `*.test.ts`, `src/adapters/openmeteo/__fixtures__/` (hand-built, reviewable JSON: Cork full 73-slot, nulls/malformed variants derived in-test from it, km/h units, length mismatch, duplicate/unordered/missing/off-grid times, half-hour grid, Europe/Dublin DST change 2027-03-28 window, provider error body, geocoding Cork multi-result + empty).
Tests (minimum, one `it` per bullet):
- DSF-TC-DATA-001: record carries provider, retrievedAt, location, timezone, units, coverage.
- DSF-TC-DATA-002: request URL has `wind_speed_unit=ms`; `km/h` units → `units` error.
- DSF-TC-DATA-003 ★: exact 73 grid → complete; duplicate, unordered, missing, off-grid each → incomplete with the right problem; array length mismatch → `schema`; Kolkata :30 grid → incomplete; DST-week fixture → complete, 73 consecutive UTC epochs.
- DSF-TC-DATA-004 ★: `0` → `{ok:true,value:0}`; `null` → null; missing key → absent; `"abc"` → malformed — for a wind, a gust and a precipitation value.
- DSF-TC-LOC-002 (adapter part): Cork search keeps 3 results with distinct `admin1`/`country`; empty query → no fetch; no `results` → `[]`; invalid coordinate dropped.
- Errors: http 500, provider body, fetch reject, timeout (fake fetch honouring the signal), invalid input → no fetch call.
Then: RTM statuses for these tests (Pass only for tests actually run), evidence records per AGENTS.md "Evidence record format", STATUS handoff row.
Gate: same as P01-A (e2e included). Commit(s): `feat(P01-B): Open-Meteo forecast/geocoding adapters (SRS-WEA-007, SRS-FCT-005, DSF-TC-DATA-001..004)`.

## Exit gate (Phase 01)
All gates green on the merged head; browser CORS evidence present; DATA-003/004 ★ Pass with evidence; verifier report from a vendor ≠ implementer; Hermes review file `reviews/p01-*.md`; delegated sign-off recorded in STATUS + Discord notice.

## Deferred (first consumer later)
Display-unit conversion (DATA-002 display half) → Phase 03. Device geolocation (`source: 'device'`, DSF-TC-LOC-001) → Phase 03. Assessment use of `Reading` → Phase 02. Refresh / in-memory retention (F-006) → Phase 03.
