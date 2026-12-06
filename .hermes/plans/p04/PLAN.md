# Phase 04 Plan — Preferences and App-Shell Offline Behavior

**Controlling specs:** `DECISIONS.md` D-011, `IMPLEMENTATION_PLAN.md` Phase 04, `AGENTS.md`, `TRACEABILITY_MATRIX.md` (`SRS-DAT-005`, `SRS-DAT-006`, `SRS-DAT-007`, `DSF-TC-DAT-001`, `DSF-TC-CACHE-001`).

## Design (Ponytail + D-011, zero new dependencies)

1. **Preferences (`src/adapters/persistence/preferences.ts` + `.test.ts`):**
   - Single LocalStorage key `dsf.preferences.v1` holding ONLY the four D-011 fields:
     - `lastLocation`: `{ name, admin1?, country?, latitude, longitude, timezone?, source }` (no location history; never stores personal/home labels beyond the selected place).
     - `profileId`: `"dji-neo-2" | "dji-mini-5-pro" | null`
     - `unit`: `"km/h" | "m/s"`
     - `daylight`: `boolean`
   - Never persist forecasts, timestamps of forecasts, or `userLimits` (D-011).
   - Pure `readPreferences(storage?)` and `writePreferences(prefs, storage?)` with runtime validation (no `as` casts except `as const`, no `any`, no `!`). Corrupted JSON, invalid field types, or `SecurityError`/`QuotaExceededError` fall back safely to defaults without crashing.
   - `App.tsx` initializes `unit`, `daylight`, `profile` (looked up from `BUILT_IN_PROFILES` by `profileId`), and if `lastLocation` is present, triggers `load(lastLocation)` on mount; updates LocalStorage whenever any of the four preferences changes.
   - `src/domain/` remains pure (no `localStorage`, no `navigator`, no `fetch`).

2. **App-shell-only Service Worker (`public/sw.js` + `vite.config.ts` build manifest + `src/main.tsx`):**
   - No `vite-plugin-pwa` or `workbox` dependency needed: a small `vite.config.ts` `writeBundle` hook writes `dist/shell-assets.json` listing the built hashed JS/CSS assets (`/` + `index.html` + `assets/*`), and `public/sw.js` reads `/shell-assets.json` on `install` to precache the versioned app shell.
   - On `activate`, old cache versions (`dsf-shell-*`) are deleted and `clients.claim()` is called.
   - On `fetch`:
     - Only handles same-origin `GET` navigation / app-shell requests (`cache.match` fallback to `/index.html` for navigations).
     - **Never** caches or intercepts cross-origin requests (`api.open-meteo.com`, `geocoding-api.open-meteo.com`) — always network-only!
   - `src/main.tsx` registers `/sw.js` in production/supported browsers (`if ("serviceWorker" in navigator)`) silently ignoring registration errors in test/dev environments where SW is unavailable.

3. **Offline UI behavior (`src/ui/copy.ts`, `src/App.tsx`):**
   - Add `copy.offlineNoForecast = "Offline — no forecast available"` (exact D-011 string).
   - When `loaded === null` and (`!navigator.onLine` on mount with `lastLocation`, or `fetchForecast` fails while `!navigator.onLine`), show `"Offline — no forecast available"` and never present the shell as live weather.
   - When `loaded !== null` and refresh fails (including offline), retain the in-memory forecast with its source, retrieval time, age, and `"Refresh failed: ..."` (`DSF-TC-CACHE-001` / `SRS-DAT-005`).

4. **Verification (`e2e/dashboard.spec.ts` + Vitest + RTM + Evidence):**
   - Unit tests (`src/adapters/persistence/preferences.test.ts`): round-trip valid preferences, corrupt JSON, invalid fields, storage throw safety, no location history stored.
   - E2E tests (`e2e/dashboard.spec.ts`):
     - `DSF-TC-DAT-001`: select location, profile, `m/s`, uncheck daylight → reload page → preferences restored and last location fetched; LocalStorage contains no forecast data and no location history.
     - `DSF-TC-CACHE-001` + offline reload: load forecast, go offline (`context.setOffline(true)`), click Refresh → prior forecast, attribution, retrieval time, and age remain visible with failure notice; reload while offline (`vite preview` with registered SW or offline route) → shell loads and displays `"Offline — no forecast available"` with zero weather values.
   - All 6 gates (`typecheck`, `lint`, `format`, `test`, `build`, `test:e2e`) exit 0.
