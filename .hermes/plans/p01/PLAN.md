# Phase 01 plan — Weather data integration (rev 3)

Status: rev 3 after plan review 2 (Codex / OpenAI / GPT-6: REJECT on 3 narrow items — `reviews/p01-plan-review-2.md`). Rev 2 answered review 1 (`reviews/p01-plan-review-1.md`). Confirmation review pending.
Gate: Phase 00 signed off; Phase 01 authorized (STATUS.md).
Author: Hermes / Anthropic / Claude Opus 5.5. Implementer: Polly → `codex` (OpenAI). Verifier: Polly → `claude_code` (Anthropic) + Hermes review.
Sources: IMPLEMENTATION_PLAN.md "Phase 01 — Weather data integration"; DATA_SOURCES.md; DECISIONS D-002, D-004, D-006, D-011, D-012; SRS-WEA-*, SRS-LOC-*, SRS-FCT-005, SRS-DAT-*; RTM DSF-TC-DATA-001…004, DSF-TC-LOC-002, DSF-TC-READINESS-001; AGENT_DECISIONS AD-007…AD-011.

## Probed provider facts (Hermes 2026-12-05; re-confirmed by Codex review 1)

- `GET https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&hourly=H&current=C&daily=sunrise,sunset&timezone=auto&timeformat=unixtime&wind_speed_unit=ms&forecast_hours=73&forecast_days=4` (Cork) → 73 hourly epochs; first = `floorHour(now)` (1796482800 for now 1796483869), last = first + 72 h; `timezone "Europe/Dublin"`, `utc_offset_seconds`, provider `latitude/longitude`; `current` has `time`, `interval: 900` and every C field incl. `visibility`; `daily` has 4 epochs. These are observations, not invariants: the coverage rule below decides.
- Units observed (exact strings): hourly/current `°C`, `%`, `mm`, `wmo code`, `m`, `m/s`, `°`; `current.is_day` unit `""`; `current.interval` `seconds`; all `time` and `daily.sunrise/sunset` `unixtime`.
- Invalid coordinate → HTTP 400 `{"reason":"Latitude must be in range of -90 to 90°. Given: 95.0.","error":true}`.
- `access-control-allow-origin: *` with an `Origin` header (curl only; browser evidence = P01-A).
- Geocoding `search?name=Cork` → `results[]` with `id, name, latitude, longitude, elevation, timezone, country, country_code, admin1`; no match → body without `results`.
- `timezone=auto` in Asia/Kolkata → hourly grid on :30 UTC (AD-007: coverage incomplete, fails safe).

## Contracts (binding — shapes change only by plan amendment)

```ts
// src/domain/weather/types.ts — types + constants only. Domain: no React/browser/network/clock/storage.
export type MissingReason = 'absent' | 'null' | 'malformed';
export type Reading = { ok: true; value: number } | { ok: false; reason: MissingReason };
export const WIND_HEIGHTS_M = [10, 80, 120, 180] as const; // 180 = information only (D-002)
export type WindHeightM = (typeof WIND_HEIGHTS_M)[number];
// Wind keyed by height: windSpeedMps[80] ≙ DATA_SOURCES `windSpeed80mMps` (same field, map form).

export interface HourlySlot {
  time: number; // slot start, epoch ms UTC
  temperatureC: Reading; apparentTemperatureC: Reading; relativeHumidityPct: Reading; dewPointC: Reading;
  precipitationMm: Reading; precipitationProbabilityPct: Reading; weatherCode: Reading;
  cloudCoverPct: Reading; visibilityM: Reading;
  windSpeedMps: Record<WindHeightM, Reading>; windDirectionDeg: Record<WindHeightM, Reading>;
  windGusts10mMps: Reading; // gusts only at 10 m (D-002)
}
export interface CurrentConditions {
  time: number; intervalS: number; isDay: boolean | null; // DATA_SOURCES §4 boolean; provider sends 1/0
  temperatureC: Reading; relativeHumidityPct: Reading;
  apparentTemperatureC: Reading; precipitationMm: Reading; weatherCode: Reading; cloudCoverPct: Reading;
  visibilityM: Reading; windSpeed10mMps: Reading; windDirection10mDeg: Reading; windGusts10mMps: Reading;
}
export interface DailySun { date: number; sunrise: Reading; sunset: Reading } // epoch ms; Reading.value = epoch ms
export type CoverageProblem =
  | { kind: 'missing'; time: number } | { kind: 'duplicate'; time: number }
  | { kind: 'unexpected'; time: number } | { kind: 'unordered' };
export interface Coverage { start: number; end: number; expectedSlots: 73; complete: boolean; problems: CoverageProblem[] }
export interface Forecast {
  provider: 'Open-Meteo'; requestUrl: string; retrievedAt: number; // epoch ms; requestUrl carries all request parameters
  location: Location; providerLatitude: number; providerLongitude: number;
  timezone: string; utcOffsetSeconds: number;
  units: { hourly: Record<string, string>; current: Record<string, string>; daily: Record<string, string> }; // provider strings as received, after validation
  coverage: Coverage;
  current: CurrentConditions | null; // null = provider block absent or structurally invalid → "unavailable"
  hourly: HourlySlot[]; // only validated on-grid, unique slots, ascending
  daily: DailySun[]; // [] when the block is absent or structurally invalid (sunrise/sunset "where available", SRS-WEA-003)
}
// src/domain/location/types.ts
export interface Location { name: string; latitude: number; longitude: number; country?: string; admin1?: string;
  timezone?: string; elevationM?: number; source: 'geocoding' | 'device'; providerId?: number }
export function isValidCoordinate(lat: number, lon: number): boolean; // Number.isFinite both, lat ∈ [-90,90], lon ∈ [-180,180]
```

```ts
// src/adapters/openmeteo/errors.ts
export type ProviderError = { kind: 'network' | 'timeout' | 'http' | 'provider' | 'schema' | 'units' | 'invalid-input'; message: string; status?: number };
export type Result<T> = { ok: true; value: T } | { ok: false; error: ProviderError };
```

Criticality (D-006) is a Phase 02 concern — its first consumer is the assessment. Phase 01 keeps every value as a `Reading` so no criticality decision is lost (AD-011).

### Adapter functions
- `src/adapters/openmeteo/forecast.ts`
  - `buildForecastUrl(location: Location): string` — exactly the probed query; H = `temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,precipitation_probability,weather_code,cloud_cover,visibility,wind_speed_10m,wind_speed_80m,wind_speed_120m,wind_speed_180m,wind_direction_10m,wind_direction_80m,wind_direction_120m,wind_direction_180m,wind_gusts_10m`; C = `temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m`. Coordinates as given (no rounding).
  - `parseForecast(json: unknown, ctx: { location: Location; retrievedAt: number; requestUrl: string }): Result<Forecast>` — pure.
  - `fetchForecast(location, deps?: { fetch?: typeof fetch; now?: () => number; timeoutMs?: number }): Promise<Result<Forecast>>` — defaults `globalThis.fetch`, `Date.now`, `10_000`.
- `src/adapters/openmeteo/geocoding.ts`
  - `searchPlaces(query: string, deps?: { fetch?; timeoutMs? }): Promise<Result<Location[]>>`.

### Rules the tests pin
1. **Envelope (schema error, whole response rejected):** body not JSON or not an object; missing/non-finite `latitude`, `longitude`, `utc_offset_seconds`; missing/empty-string `timezone`; missing `hourly` or `hourly_units`; `hourly.time` not an array, or any element not an integer → `schema`. Any requested hourly array missing is NOT schema (its values become `absent`); a present hourly array whose length ≠ `hourly.time.length` → `schema`.
2. **Values (never rejected):** key missing → `absent`; `null` → `null`; non-number or non-finite → `malformed`; any finite number (incl. `0`, negatives) → `{ ok: true, value }`. Never zero-filled, never interpolated. `daily` sunrise/sunset: unixtime seconds → ms.
3. **current / daily (lenient):** `current` absent, not an object, or `current.time`/`current.interval` not integers → `current: null`. Otherwise every `current` field maps with rule 2, except `is_day`: provider `1` → `true`, `0` → `false`, anything else (missing, `null`, other number, non-number) → `null`; never coerced to a number. `daily` absent, or `daily.time` not an integer array, or `sunrise`/`sunset` missing or with length ≠ `daily.time.length` → `daily: []`. An empty `daily.time` array is valid and maps to `daily: []`. Otherwise one `DailySun` per epoch, values via rule 2 (seconds → ms).
4. **Units (units error, whole response rejected):** for every field key present in `hourly` / `current` / `daily`, its unit must exist in the matching `*_units` object and equal: temperature/apparent/dew point `°C`; humidity, precipitation_probability, cloud_cover `%`; precipitation `mm`; weather_code `wmo code`; visibility `m`; wind_speed_*, wind_gusts_* `m/s`; wind_direction_* `°`; time, sunrise, sunset `unixtime`; is_day `""`; interval `seconds`. (`requestUrl` is the canonical record of the request parameters; no separate parameter object.) Units of absent fields are not checked. Any mismatch or missing unit → `units` (DS-AC-002). No conversion code: the request asks for m/s.
5. **Coverage (D-012; uses `retrievedAt`, not render time):** grid G = `floorHour(retrievedAt) + k·3 600 000 ms`, k = 0…72. Process `hourly.time` (seconds → ms): an epoch occurring more than once → one `duplicate` problem per distinct epoch, ALL copies excluded; an epoch not in G → `unexpected`, excluded; if any adjacent pair is descending → one `unordered` problem, remaining slots sorted ascending; each epoch of G with no surviving slot → `missing`. `complete = problems.length === 0`. `start`/`end` = first/last of G. Incomplete coverage is still `{ ok: true }` — consumers must check `coverage.complete` (Phase 02 makes missing slots Insufficient).
6. **Errors:** invalid input coordinate → `invalid-input`, no request made. `fetch` rejects with `AbortSignal.timeout` → `timeout` (`error.name === 'TimeoutError'`); any other rejection → `network` (covers CORS, AD-008). Non-2xx with JSON `{ error: true, reason: string }` → `provider` with `status`; other non-2xx → `http` with `status`. 2xx with `{ error: true, reason }` → `provider`. Message = provider `reason`, or `HTTP <status>`, or the thrown error's message; cut to the first 200 characters, no ellipsis. Tests assert `kind` and `status` only, plus one test for the 200-char cut.
7. **Geocoding:** trimmed empty query → `{ ok: true, value: [] }` without a request. Request `https://geocoding-api.open-meteo.com/v1/search?name=<encodeURIComponent(trimmed)>&count=10&language=en&format=json`. No `results` → `[]`. `results` present but not an array → `schema`. Each result: missing `name` or invalid coordinate → dropped; else `Location` with `source: 'geocoding'`, `providerId = id`, optional fields copied when they are strings/finite numbers. Provider order preserved, no dedupe. Same error rules as 6.
8. **Domain lint guard** (`eslint.config.js`, block with `files: ['src/domain/**/*.{ts,tsx}']`):
   - `no-restricted-imports`: `patterns: ['react', 'react-*', 'react/*', 'react-dom', 'react-dom/*']` plus `paths: ['zod']` (validation lives in adapters).
   - `no-restricted-globals`: `fetch`, `XMLHttpRequest`, `WebSocket`, `window`, `document`, `navigator`, `localStorage`, `sessionStorage`, `indexedDB`, `caches`, `performance`, `globalThis`, `self`.
   - `no-restricted-properties`: `{ object: 'Date', property: 'now' }`.
   - `no-restricted-syntax`: `NewExpression[callee.name='Date'][arguments.length=0]`, `CallExpression[callee.name='Date']` (both: "Pass time in as an argument").
   - Ceiling: an aliased global (`const g = globalThis`) is blocked by the `globalThis` rule; a `Date` held in another variable is not — review catches it.

## Packets

### P01-A — Scaffold, lint boundary, browser CORS evidence
Deps (pre-approved list only): react, react-dom, vite, @vitejs/plugin-react, typescript, eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals, prettier, @playwright/test (+ `npx playwright install chromium`). Zod and Vitest arrive in P01-B (first consumer). If any package outside this list (e.g. `@types/node`) turns out to be required: STOP, report the package and why — do not install it.
Files (new or edited): `package.json` (keep `engines`; scripts: `dev`=`vite`, `build`=`tsc --noEmit -p tsconfig.json && vite build`, `typecheck`=`tsc --noEmit -p tsconfig.json`, `lint`=`eslint .`, `format`=`prettier --check .`, `test:e2e`=`playwright test`), `package-lock.json`, ONE `tsconfig.json` (strict, `noUncheckedIndexedAccess`, `moduleResolution: "bundler"`, `module: "ESNext"`, `target: "ES2022"`, `jsx: "react-jsx"`, `skipLibCheck: true`, `types: ["vite/client"]`, include `src` and `e2e` only — `vite.config.ts` and `playwright.config.ts` are excluded and loaded by their own tools; keep both free of Node-only imports such as `node:path`/`process`), `index.html`, `vite.config.ts` (react plugin; `server: { host: '127.0.0.1', port: 5173, strictPort: true }` — never a public interface, AGENTS rule 7), `eslint.config.js` (typescript-eslint recommended + react-hooks + rule 8; ignores `dist`, `playwright-report`, `test-results`), `.prettierrc` (`{}`), `.prettierignore` (`dist`, `playwright-report`, `test-results`, `package-lock.json`, `.hermes`, `*.md`), `src/main.tsx`, `src/App.tsx` (heading "DroneSafeFlight" and the line "Meteorological guidance only — airspace restrictions not verified"), `playwright.config.ts` (chromium only, `baseURL http://127.0.0.1:5173`, `webServer: { command: 'npm run dev', url: 'http://127.0.0.1:5173', reuseExistingServer: false }`), `e2e/cors.spec.ts`, `TEST_EVIDENCE/<run-date>_DSF-TC-READINESS-001_1.md`.
`e2e/cors.spec.ts` (live API, E2E only): `page.goto('/')`, then inside `page.evaluate` `fetch` the forecast URL for Cork (51.8985, -8.4756 — public city centre) built with the exact query above, and `fetch` geocoding `name=Cork`. Assert: both HTTP 200; `hourly.time.length === 73`; `hourly_units.wind_speed_10m === 'm/s'`; `current.visibility` is a number; geocoding `results[0]` has `name, latitude, longitude, timezone, country, admin1`. A browser CORS failure surfaces as a rejected `fetch` → test fails.
Evidence file (AGENTS.md "Evidence record format"): origin `http://127.0.0.1:5173`, Chromium version (`npx playwright --version` + browser version from the test), UTC date-time, both request URLs, observed statuses/assertions; plus the Open-Meteo terms/attribution review: read https://open-meteo.com/en/terms and https://open-meteo.com/en/license on the run date, quote the required attribution text and the non-commercial/usage limits. Result Pass only if the e2e test passed in this run.
Lint guard check (no throwaway file): `printf 'export const x = fetch;\nexport const t = Date.now();\n' | npx eslint --stdin --stdin-filename src/domain/probe.ts`; it must exit non-zero naming `no-restricted-globals` and `no-restricted-properties`. Quote the output in the evidence file.
Gate: `npm run typecheck && npm run lint && npm run format && npm run build && npm run test:e2e`, each exit 0 (judge by exit code, not grep).
Commit: `chore(P01-A): scaffold Vite+React+TS, domain lint boundary, browser CORS check (DSF-TC-READINESS-001)`.

### P01-B — Forecast + geocoding adapters (TDD)
Deps: zod, vitest (pre-approved). Script `test`=`vitest run`. Add `vitest` types only if `tsc` needs them (`vitest/globals` is NOT used — import `describe/it/expect` explicitly).
Files (new): `src/domain/weather/types.ts`, `src/domain/location/types.ts` (+ `isValidCoordinate`), `src/domain/location/types.test.ts`, `src/adapters/openmeteo/{errors,forecast,geocoding}.ts`, `src/adapters/openmeteo/{forecast,geocoding}.test.ts`, `src/adapters/openmeteo/__fixtures__/`:
- `forecast-cork.json` — hand-built valid response: `latitude 51.9, longitude -8.48, timezone "Europe/Dublin", utc_offset_seconds 0`, all H/C/daily fields with the probed units, `hourly.time` = 73 epochs from `1796482800` step 3600, `current.time 1796483700, interval 900, is_day 1`, `daily` copied from the probe: `time [1796428800,1796515200,1796601600,1796688000]`, `sunrise [1796459068,1796545542,1796632013,1796718481]`, `sunset [1796487863,1796574238,1796660617,1796746999]`. Tests use `retrievedAt = 1796483869000`. Variants (nulls, malformed, km/h, length mismatch, duplicate/unordered/missing/off-grid, `{error:true}`) are derived in-test from this fixture with small helpers, not separate files.
- `forecast-dst.json` — same shape, `hourly.time` = 73 epochs from `1806148800` (2027-03-27T12:00Z) step 3600, crossing the Europe/Dublin change at 2027-03-28T01:00Z; tests use `retrievedAt = 1806149400000` (12:10Z).
- `forecast-kolkata-grid.json` — 73 epochs from `1796481000` (:30 grid); `retrievedAt = 1796483869000`.
- `geocoding-cork.json` — 3 results copied from the probe (Ireland/Munster, US/Georgia, US/Kentucky).
Tests — one `it` per bullet, RED first:
- DSF-TC-DATA-001: Cork → `provider`, `retrievedAt`, `requestUrl`, `location`, `providerLatitude/Longitude`, `timezone`, `utcOffsetSeconds`, `units.hourly/current/daily`, `coverage` present and equal to fixture values.
- DSF-TC-DATA-001 (mapping): slot 0 and `current` map every H/C field to the right `Reading` (one table-driven assertion over the field map); `daily[0].sunrise.value === 1796459068000` (fixture seconds 1796459068 × 1000); `current.isDay` for `1` → true, `0` → false, missing → null, `null` → null, `2` → null; `daily.time: []` → `daily: []`.
- DSF-TC-DATA-002: `buildForecastUrl` contains `wind_speed_unit=ms`, `timeformat=unixtime`, `forecast_hours=73`, `timezone=auto`; unit `km/h` on `wind_speed_80m` → `units`; missing unit for a present field → `units`; absent field with no unit → ok.
- DSF-TC-DATA-003 ★: Cork → complete, 73 slots, ascending; slot 5's time set to slot 4's → `duplicate`(t4), both copies gone, `missing`(t4) and `missing`(t5); two adjacent swapped → `unordered` only, slots sorted, complete false; one epoch removed → `missing`; one epoch +1800 s → `unexpected` + `missing`; length mismatch → `schema`; non-integer time → `schema`; Kolkata → incomplete (`unexpected` ×73, `missing` ×73); DST fixture → complete, 73 consecutive epochs 3 600 000 ms apart.
- DSF-TC-DATA-004 ★: for `wind_speed_120m`, `wind_gusts_10m`, `precipitation`: `0` → `{ok:true,value:0}`, `null` → `null`, key removed → `absent` (all 73 slots), `"abc"` → `malformed`; `current` removed → `current: null`; `daily` removed → `daily: []`.
- DSF-TC-LOC-002 (adapter part): Cork → 3 Locations in provider order with distinct `admin1`/`country`; `'  '` → `[]` and fetch not called; body without `results` → `[]`; a result with latitude 95 dropped; URL encodes `São Paulo`.
- Errors (forecast and geocoding share the code path): HTTP 500 → `http`/500; HTTP 400 `{error,reason}` → `provider`/400; fetch rejects `TypeError` → `network`; fake fetch honouring the signal + `timeoutMs: 10` → `timeout`; latitude 95 → `invalid-input` and fetch not called; reason of 250 chars → message length 200.
- `isValidCoordinate`: 90/180 true; 90.0001, -180.0001, NaN, Infinity false.
Then: RTM status for DSF-TC-DATA-001…004 and DSF-TC-LOC-002 (Pass only for tests run green in this packet; DATA-002 display half and LOC-002 component half stay Not Run with reason "Phase 03"); evidence records `TEST_EVIDENCE/<run-date>_DSF-TC-DATA-003_1.md`, `…_DSF-TC-DATA-004_1.md` (★), and one combined `…_DSF-TC-DATA-001-002_LOC-002_1.md`; STATUS handoff row.
Gate: `npm run typecheck && npm run lint && npm run format && npm test && npm run build && npm run test:e2e`, each exit 0.
Commit: `feat(P01-B): Open-Meteo forecast/geocoding adapters (SRS-WEA-007, SRS-FCT-005, DSF-TC-DATA-001..004)`.

## Exit gate (Phase 01)
All gates green on the merged head; browser CORS evidence present; DATA-003/004 ★ Pass with evidence; verifier from a vendor ≠ implementer; Hermes review file `reviews/p01-*.md`; delegated sign-off recorded in STATUS + Discord notice.

## Deferred (first consumer later)
D-006 criticality map → Phase 02 (AD-011). Display-unit conversion (DATA-002 display half) → Phase 03. Device geolocation (`source: 'device'`, DSF-TC-LOC-001) → Phase 03. Refresh / in-memory retention (F-006) → Phase 03. Tailwind / Testing Library → Phase 03 (AD-010).
