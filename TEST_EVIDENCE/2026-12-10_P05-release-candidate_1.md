Test ID / version: P05 release-candidate verification (DSF-TS-001 G1–G10), run 1
Linked IDs (SRS / SR / DS / AT): all MUST rows in TRACEABILITY_MATRIX.md §4; SR-AC-001–009; D-016, D-017
Date-time (UTC): 2026-12-10
Commit / build: 08c7d74 (release candidate); vercel.json + legal pages from cbb91ae
Level and procedure: static gates, Vitest unit, Playwright E2E (Chromium), dependency audit, dist secret/PII/source-map sweep, CSP check on production build (vite preview + vercel.json headers injected via Playwright route), RTM bidirectional review
Environment (OS, Node, browser + versions, device): CachyOS Linux 7.3.5, Node v26.14.0, npm, Playwright 1.65.2 Chromium, desktop host
Fixture or request details: src/adapters/openmeteo/__fixtures__/forecast-cork.json, geocoding-cork.json (mocked); CSP check used live Open-Meteo + OSM tiles for Cork (public landmark)
Expected: all gates exit 0; all automated MUST cases Pass; zero CSP violations; zero vulnerabilities; no source maps, secrets or personal data in dist
Actual:
- typecheck, lint, format, build: exit 0
- unit: 42/42 Pass
- E2E: 31/31 Pass (29 existing + 2 added: DSF-TC-WEA-002; DSF-TC-FCT-004/PROFILE-001/DATA-002)
- npm audit --omit=dev: 0 vulnerabilities
- dist: 0 source maps; no secrets, private IPs, tailnet names, usernames, home paths or personal email
- CSP (production build): 0 violations with search, map tiles (6 loaded), geolocation, service worker, legal pages and storage-clear button exercised; geolocation stored as 51.9, -8.48 (2 dp)
- Defect P05-D1 (SRS-WEA-003 sunrise/sunset never displayed since Phase 03): fixed in 08c7d74, verified by DSF-TC-WEA-002
- Failed run kept: first DSF-TC-WEA-002 authoring run failed because the test override used route.fetch() (live network) instead of the fixture; test corrected, product unchanged
- RTM coverage (MUST rows touched in P05): Pass 29, Partial 4 (LOC-001, LOC-006, UI-001, UI-006: physical-device halves), Not Run 1 MUST (NF-002 device matrix) + 1 SHOULD (NF-008 timing), N/A 3 (WND-004 D-002; NF-001, NF-009 D-017)
Manual checks remaining (owner, on Vercel preview):
- [ ] Galaxy S26 Ultra Chrome: search, select drone, hour cards, swipe deck, map, Settings limits
- [ ] Xiaomi Pad 7 Pro Chrome: same
- [ ] Desktop Firefox and Edge: same (D-013 matrix; record versions)
- [ ] "Use my location": permission prompt appears only after the button; deny → manual search still works
- [ ] Real offline: open once, airplane mode, reload → shell opens with "Offline — no forecast available"
- [ ] Usable information within 5 s (NF-006) and full task within 30 s (URS §6)
Known limitations:
- Meteorological guidance only; airspace restrictions not verified
- Gusts only at 10 m; above 10 m at most Caution (D-002, D-003)
- Open-Meteo free tier is non-commercial and rate-limited; OSM tiles subject to OSMF usage policy
- Legal texts are drafted, not reviewed by a lawyer
Result: Pass (automated part); release gated on manual checks above
Defect ID: P05-D1 (closed)
Implementer (harness / vendor / model): UI: Hermes subagent / OpenAI / gpt-5.6-sol; P05 fix + tests: Hermes / Anthropic / Claude Opus 5.5
Verifier (harness / vendor / model): Hermes / Anthropic / Claude Opus 5.5 (independent of the OpenAI UI implementer)

Deployment addendum (2026-12-10):
- `vercel deploy --prebuilt` (intended as preview) was published as Production on first deploy of the new project and aliased to https://dronesafeflight.vercel.app. Disclosed to owner.
- Live headers verified with curl: CSP, HSTS, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP/CORP all present. Deployment-specific URLs return 302 (Vercel Authentication).
- /src/main.tsx and *.map return 404 (no source uploaded).
- Live smoke (headless Chromium 390 px, real Open-Meteo/OSM): Cork search → current conditions usable in 2.2 s from navigation (NF-006 desktop-host sample, includes scripted typing); 6 map tiles; no console errors; no horizontal overflow. Screenshot design/build/live-390.png.

Defect P05-D2 (2026-12-11): service worker served index.html cache-first under an unchanged CACHE_NAME, so returning visitors never received new deploys (owner kept seeing already-fixed deck bugs). Fixed: network-first for navigations/index.html with offline fallback, cache-first only for hashed /assets/, CACHE_NAME dsf-shell-v3. Verified on vite preview: old sw.js after a simulated deploy shows the stale page (Fail, kept as evidence); new sw.js shows the new page online, shell still loads offline, only dsf-shell-v3 remains (Pass). Gates exit 0, 42 unit, 32 E2E. Deck fix verified live in Firefox 900/1100 and Chromium Pixel 7/1100.
