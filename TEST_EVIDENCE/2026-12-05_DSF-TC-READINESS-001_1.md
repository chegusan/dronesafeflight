# DSF-TC-READINESS-001 — run 1 (P01-A: browser CORS, lint guard, terms review)

Test ID / version: DSF-TC-READINESS-001, run 1 (partial: browser CORS + terms evidence; adapter contract pending P01-B)
Linked IDs (SRS / SR / DS / AT): DS-AC-009; SRS-WEA-007; D-012; AD-007, AD-008, AD-012
Date-time (UTC): 2026-12-05T15:50Z (gate and e2e run)
Commit / build: branch p01-a on base p01-a-base; commit SHA recorded in the PR and STATUS handoff row (a commit cannot contain its own SHA)
Level and procedure: E2E (Playwright, live API) + static lint check + documentation review. `npm run test:e2e` loads the Vite dev server, then `fetch`es both URLs from the page context (browser CORS applies).
Environment: Linux (CachyOS, Playwright fallback build ubuntu24.04-x64), Node v26.13.1, Playwright 1.65.2, Chromium 159.0.8154.6 (headless), origin http://127.0.0.1:5173

Fixture or request details (live, Cork city centre 51.8985, -8.4756):
- Forecast: https://api.open-meteo.com/v1/forecast?latitude=51.8985&longitude=-8.4756&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation,precipitation_probability,weather_code,cloud_cover,visibility,wind_speed_10m,wind_speed_80m,wind_speed_120m,wind_speed_180m,wind_direction_10m,wind_direction_80m,wind_direction_120m,wind_direction_180m,wind_gusts_10m&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,visibility,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=sunrise,sunset&timezone=auto&timeformat=unixtime&wind_speed_unit=ms&forecast_hours=73&forecast_days=4
- Geocoding: https://geocoding-api.open-meteo.com/v1/search?name=Cork&count=10&language=en&format=json

Expected: both fetches resolve (no CORS rejection) with HTTP 200; hourly.time.length = 73; hourly_units.wind_speed_10m = "m/s"; current.visibility is a number; geocoding results[0] has name, latitude, longitude, timezone, country, admin1.

Actual (e2e output): forecastStatus 200, geocodingStatus 200, hourlyCount 73, windSpeedUnit "m/s", currentVisibility 12040, results[0] = Cork, Ireland / Munster, 51.89797, -8.47061, Europe/Dublin. Playwright: `1 passed`.

## Gate (each judged by exit code)

| Command | Exit |
|---|---|
| npm run typecheck | 0 |
| npm run lint | 0 |
| npm run format | 0 |
| npm run build | 0 |
| npm run test:e2e | 0 |

## Lint guard check (rule 8)

Command: `printf 'export const x = fetch;\nexport const t = Date.now();\n' | npx eslint --stdin --stdin-filename src/domain/probe.ts` → exit 1:

```
  1:18  error  Unexpected use of 'fetch'                                              no-restricted-globals
  2:18  error  'Date.now' is restricted from being used. Pass time in as an argument  no-restricted-properties
✖ 2 problems (2 errors, 0 warnings)
```

Extra: `printf 'import React from "react";\nexport default React;\n' | npx eslint --stdin --stdin-filename src/domain/probe.ts` → exit 1: `1:1 error 'react' import is restricted from being used by a pattern no-restricted-imports`.
(ESLint also prints a non-fatal MODULE_TYPELESS_PACKAGE_JSON warning about eslint.config.js; `"type": "module"` was not added because it is outside the P01-A file contract.)

## Open-Meteo terms / licence review (read 2026-12-05)

Sources: https://open-meteo.com/en/terms and https://open-meteo.com/en/licence (the `/en/license` spelling returned an empty body).
- Data licence: "API data are offered under Attribution 4.0 International (CC BY 4.0)".
- Attribution: "You must give appropriate credit, provide a link to the licence, and indicate if changes were made." and "You must include a link next to any location Open-Meteo data are displayed", example `<a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>`.
- Free-tier limits: "Less than 10'000 API calls per day, 5'000 per hour and 600 per minute." Rate limits are applied by IP address and application.
- Non-commercial only: "You may only use the free API services for non-commercial purposes." Private or non-profit apps without subscriptions or advertising qualify; apps with subscriptions or ads are commercial.
- "We reserve the right to block applications and IP addresses that misuse our service without prior notice."
- Consequence for DroneSafeFlight: private, personal, non-commercial use is within the free tier. Phase 03 UI must show a "Weather data by Open-Meteo.com" link next to the weather display (follow-up for Phase 03; not implemented in P01-A). Commercial or public use would need a paid plan (owner decision, out of scope).

## Result

Result: Pass for the P01-A scope (browser CORS, lint guard, terms review). The test case as a whole stays Partial until P01-B proves the adapter contract.
Defect ID: none
Implementer (harness / vendor / model): Claude Code / Anthropic / Claude Sonnet 5.5 (dispatched by polly)
Verifier (harness / vendor / model): Polly → codex / OpenAI / GPT-6 (session 339b86ddc0da485e9793c2fda9edf50b, PASS); gates and e2e re-run by Hermes / Anthropic / Claude Opus 5.5 on 1db7d61 — all exit 0, Chromium 159.0.8154.6
