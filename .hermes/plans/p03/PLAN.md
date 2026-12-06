# Phase 03 plan — Frontend dashboard (rev 2)

Status: **APPROVED** rev 2 — plan review 1 REJECT, re-review APPROVE-WITH-CHANGES (one wording fix, applied) by codex / OpenAI (`reviews/p03-plan-review-{1,2}.md`). WINDOW-002 daylight arithmetic checked by Hermes (sunrise 2026-12-06 08:25:42Z, sunset 16:23:58Z). Entry gate: Phase 02 signed off. MVP ends with this phase (owner delegation: Phases 00–03).
Author: Hermes / Anthropic / Claude Opus 5.5. Implementer: Polly → `codex` (OpenAI). Verifier: Polly → `claude_code` (Anthropic) + Hermes review (incl. screenshots).
Authority: SRS/DECISIONS > SAFETY_RULES (incl. Appendix A copy) > this plan. Consumes Phase 01 adapters and Phase 02 `assessForecast` unchanged.

## Choices this plan makes (AGENT_DECISIONS rows, pending owner review)

- **AD-018 styling:** one plain `src/styles.css` (CSS custom properties, grid, media queries); Tailwind not installed. One screen; a utility framework adds a build step for ~200 lines of CSS.
- **AD-019 component testing:** no jsdom / Testing Library (jsdom is not on the pre-approved list). Pure view helpers are unit-tested in Vitest (node); UI behaviour is tested in Playwright with `page.route` serving the P01 fixtures and `page.clock` fixed at the fixture retrieval instant. No live API in these tests (AGENTS.md "Repository conventions"); the P01-A CORS spec stays the only live test.
- **AD-020 copy:** SAFETY_RULES Appendix A strings are used verbatim under the delegation; owner approval of the copy stays pending (DSF-TC-UI-003 / owner review).
- **AD-021 units:** wind speed display unit is an in-memory select, km/h (default) or m/s; the other unit is never used for rules (assessment input stays canonical m/s). Temperatures °C, visibility km, precipitation mm. Persisting the choice (SRS-DAT-007) is Phase 04.
- **AD-022 no persistence:** selected location, profile, user limits, altitude and daylight toggle live in React state only (LocalStorage preferences = Phase 04, outside the MVP).
- **AD-023 visual direction (SRS-UI-003):** "VFR sectional chart": pale chart-blue paper `#E9F0F3`, chart ink `#14324A`, airspace magenta `#A3326B` (selection/focus only), terrain tint `#D8E3D1` (daylight shading). Status colours + glyph + word, never colour alone: Favourable `#2F7A4D` ✓, Caution `#A86A12` △, Unfavourable `#B3261E` ✕, Insufficient data `#56626B` ?. System font stack (no web-font download — privacy and offline). The one memorable element is the 73-hour timeline ribbon (status glyph per hour, daylight band, selected hour in magenta); everything else is quiet tables. No cards-with-shadows kit, no all-caps eyebrows.

## Structure (minimal files)

```
src/App.tsx            state + layout (useState; one 60 s tick sets `now` so freshness/expiry update)
src/ui/copy.ts         every user-facing string (Appendix A verbatim; reason texts; error texts)
src/ui/format.ts       pure helpers: localTime(t, tz), localDate, windText(mps), reasonText(reason, altitude), statusLabel(status)
src/ui/format.test.ts  Vitest
src/ui/LocationPanel.tsx   search, results, "Use my location", selected place
src/ui/Timeline.tsx        73-hour ribbon (keyboard: ←/→/Home/End; buttons with aria-pressed + text label)
src/ui/HourDetail.tsx      selected hour: weather values, wind-by-height table, assessment + reasons
src/ui/WindowsPanel.tsx    favourable / pilot-review windows, no-favourable message, limitations copy
src/ui/ProfilePanel.tsx    profile select, altitude select, daylight toggle, user limits form, facts vs defaults vs limits
src/styles.css
e2e/dashboard.spec.ts  Playwright (mocked routes, fixed clock)
e2e/helpers.ts         route + clock setup from src/adapters/openmeteo/__fixtures__
```

## Behaviour contract (tests pin)

1. **Location (SRS-LOC-001…007):** start screen shows search + "Use my location" + guidance line. Search calls `searchPlaces`; results list shows `name`, `admin1`, `country`; empty → "No places found for "<q>"". Geolocation only on button press; denied/unavailable → message + search still works. Selected place always visible (name, region, country, coordinates to 2 decimals). Changing place refetches (`fetchForecast`).
2. **States (SRS-UI-005, SRS-DAT-004, SRS-NF-003):** loading text while fetching; each `ProviderError.kind` → its `copy.ts` message (network text mentions "network or browser blocked the request"); no crash, search stays usable.
3. **Freshness & refresh (SRS-WEA-006/008, F-006, D-004, D-011):** footer shows "Weather data by Open-Meteo.com" link (https://open-meteo.com/, CC BY 4.0), retrieval time in location time + age in minutes + band label (Recent / Ageing / Stale). Refresh button refetches; on failure retain only the last valid in-memory forecast and keep its source, retrieval time and age visible alongside "Refresh failed" and the error message. The 60 s tick only updates `now`; the assessment changes because the new `now` is passed into `assessForecast` (no other timer logic).
4. **Coverage (SRS-FCT-005):** `assessment.coverage.complete === false` → banner "Forecast incomplete: N hours missing"; missing hours render in the timeline as "No data".
5. **Timeline (SRS-FCT-001…004, SRS-UI-004/006, D-012):** the timeline shows exactly the D-012 grid of `assessForecast` (`floorHour(now)` … `+72 h`): the first button is the current hour (partly elapsed, not expired: `t + 1 h > now`); earlier hours are never shown or selectable; grid hours without a slot render "No data" and are not selectable as forecast hours. One button per grid hour, label = local hour in the location's IANA zone, status glyph + word (visually hidden word allowed but present in DOM text), daylight band; click/tap/arrow keys select; selection updates HourDetail.
6. **Hour detail (SRS-WEA-002/004/007, SRS-WND-001…008):** values with units; unavailable → "Unavailable" (never 0); wind table rows 10, 80, 120, 180 m with speed + direction "from N°"; 180 m row labelled with Appendix A 180 m text; gust row labelled "10 m surface gust"; above 10 m the gust cell for the selected altitude reads "Unknown at <h> m" (never "within limits"). Assessment block: status glyph + word, every reason via `reasonText` (D-003 example verbatim: "Gusts at 120 m unknown — only 10 m surface gust available"), guidance line "Meteorological guidance only — airspace restrictions not verified" (always rendered next to any status, window or assessment).
7. **Windows (SRS-WIN-002…006, SRS-FCT-006, D-003, D-009):** list favourable windows (local start–end, slot count); pilot-review windows with Appendix A label and their reasons; when `noFavourableWindow` show "No favourable window identified"; Appendix A hourly-forecast text wherever windows are shown; the Appendix A forecast-limitations text next to the timeline (every display of the 72-hour forecast) and next to the windows.
8. **Profile & limits (SRS-DRN-001…007, D-008, D-010, AD-013):** no profile selected by default → assessment area reads "Select a drone profile" and windows list is empty. Profile select (Neo 2, Mini 5 Pro). Three separate sections: "Manufacturer facts (reference only)" with source link + review date; "Product defaults" (the SAFETY_RULES §3 limits); "Your limits (optional, can only tighten)" — inputs in km/h for wind/gust, °C for temperatures; invalid → `validateProfile` problems listed and assessment shows the `profile-invalid` reason. Altitude select 10 / 80 / 120 only. Daylight filter checkbox defaults to on.
9. **Forbidden words (AGENTS "Safety invariants", SR-AC-008):** no copy string contains safe, approved, cleared, authorised/authorized, legal, waterproof (case-insensitive, whole word) — unit test over every exported string in `copy.ts`, and an E2E scan of `document.body.innerText` on the full dashboard.
10. **Untrusted text:** provider and place names are rendered as React text only (no `dangerouslySetInnerHTML`, no HTML strings); a hostile name is shown literally.

## Packets

### P03-A — Shell: copy, format, location, fetch, states, refresh, attribution
Files: `src/App.tsx` (rewrite), `src/ui/{copy,format}.ts`, `src/ui/format.test.ts`, `src/ui/LocationPanel.tsx`, `src/styles.css`, `src/main.tsx` (import css), `e2e/helpers.ts`, `e2e/dashboard.spec.ts`.
Tests:
- Vitest `format.test.ts`: `localTime` for Europe/Dublin across 2027-03-28 (01:00 UTC → 02:00 IST) and an Asia/Kolkata instant; `windText(20/3.6)` → "5.6 m/s (20 km/h)"; `reasonText` defined for every `ReasonCode` (exhaustive `Record<ReasonCode, …>` + one assertion per code); forbidden-word scan over all `copy.ts` strings.
- E2E harness (`e2e/helpers.ts`): `mockForecast(page, variant)` serves `forecast-cork.json` (or `forecast-dst.json`) through `page.route`, optionally transformed: `favourable` sets every hourly value to a 10 m Favourable reading (temp 15, visibility 20000, wind 2 m/s all heights, gust 3, precip 0, prob 0, code 1) — the raw fixtures have 0 °C and 0 m visibility everywhere (Unfavourable/Caution) and must not be relied on for favourable cases. Clock: `page.clock.setFixedTime(retrievedAt)` matching the fixture grid (Cork 1796483869000; DST 1806149400000). Geolocation: `page.addInitScript` replaces `navigator.geolocation.getCurrentPosition` with a stub that counts calls and invokes the error callback (`code: 1`).
- E2E (mocked, clock fixed at 1796483869000): DSF-TC-LOC-002 component half (search "Cork" → 3 results with region/country; select → place shown); DSF-TC-LOC-003 (select place → forecast request carries its coordinates; header shows the place and "Europe/Dublin"); DSF-TC-LOC-001 (stub call count 0 after load; press "Use my location" → count 1, denial message, then manual search still selects Cork); DSF-TC-UI-005 (forecast route 500 → http, `route.abort()` → network, invalid JSON → schema, `{error:true}` → provider, a route that never fulfils → timeout message after the adapter's 10 s timeout (test timeout 20 s): each message visible, search usable); hostile place name `<img src=x onerror=alert(1)>` shown literally, no `img` element created; DSF-TC-WEA-001 (current block values with units; `visibility` removed from fixture → "Unavailable"); DSF-TC-WEA-003 (attribution link + retrieval time + age visible); DSF-TC-WEA-004 (refresh → second request; refresh with 500 → old data kept + "Refresh failed" text); DSF-TC-UI-006 (no login/sign-up anywhere).
Gate: typecheck, lint, format, test, build, test:e2e — each exit 0.

### P03-B (dispatched only after P03-A passes review and is merged) — Timeline, hour detail, windows, profiles & limits
Files: `src/ui/{Timeline,HourDetail,WindowsPanel,ProfilePanel}.tsx`, edits to `src/App.tsx`, `src/ui/copy.ts`, `src/ui/format.ts` (+ tests), `src/styles.css`, `e2e/dashboard.spec.ts`.
E2E (mocked, fixed clock):
- DSF-TC-PROFILE-004 component half: no profile → "Select a drone profile", no windows listed.
- DSF-TC-FCT-002: select Neo 2 at 10 m; click hour 5 and press → → hour 6 selected; HourDetail values match the fixture for those slots.
- DSF-TC-FCT-003: `forecast-dst.json` (hourly 1806148800…1806408000 = 2027-03-27T12:00Z…2027-03-30T12:00Z) + clock 1806149400000 → the timeline buttons for 2027-03-28 00:00Z and 01:00Z are labelled 00:00 and 02:00 Europe/Dublin (no 01:00 label that day). The fixture's `daily` block is from December, so daylight is unavailable there; the test does not depend on it.
- DSF-TC-WND-001/002/003 ★: wind table rows 10/80/120/180; directions "from"; gust labelled "10 m surface gust"; altitude select has no 180 option; 180 row shows the 180 m text.
- DSF-TC-SAFETY-ALT-001 ★ component half: altitude 120 → gust cell "Unknown at 120 m", reason text present; no "within limits" text anywhere.
- DSF-TC-WINDOW-002 ★ component half: `favourable` variant, Neo 2, 10 m, daylight on → at least one favourable window listed (daylight hours of 2026-12-06 with the fixture's sunrise 1796545542 / sunset 1796574238 make the slots starting 09:00…15:00 UTC whole-hour daylight); switch to 120 m → "No favourable window identified" + pilot-review window label with the "Gusts at 120 m unknown" reason.
- DSF-TC-FCT-004 ★, DSF-TC-ASM-003 ★: limitations + hourly texts and the guidance line visible whenever windows/assessment are shown; forbidden-word scan of `innerText` passes.
- DSF-TC-PROFILE-001/002 ★ component half: three separate sections; facts show source URL + review date; "None published" water resistance; entering wind limit 50 km/h (relaxing) → problem listed + `profile-invalid` reason.
- DSF-TC-PROFILE-003 E2E: wind limit tightened below the selected hour's wind → that hour turns Unfavourable.
- DSF-TC-DAY-001 ★ component half: daylight checkbox on by default; unticking keeps hour statuses (same glyph words) and may add windows.
- DSF-TC-UI-004: every timeline button's text contains a status word; screenshot with `filter: grayscale(1)` attached as evidence.
- DSF-TC-UI-001: viewports 390×844 (with `hasTouch: true`, hour selected by `tap()`) and 1280×800 (mouse click) → no horizontal page scroll (`scrollWidth <= clientWidth`), timeline scrolls inside its own container; keyboard-only path (Tab to search, Enter, Tab to timeline, arrows) works. Real-device touch remains in DSF-TC-NF-002 (Phase 05).
- DSF-TC-DATA-002 display half: unit select km/h → m/s changes the numbers shown and leaves every timeline status word unchanged.
Gate: as P03-A. Evidence for each ★; RTM statuses; STATUS row. Hermes takes desktop + 390 px screenshots for the review file and the owner's DSF-TC-UI-003 look.

## Exit gate (Phase 03 = MVP)
Core flow works in the mocked E2E suite; Hermes runs one live smoke on `npm run dev` (Cork) as evidence only — no live data in automated UI tests; every ★ component half Pass; forbidden-word scans pass; verifier ≠ implementer vendor; review files; delegated sign-off + Discord notice with screenshots. Owner-only items listed as open: DSF-TC-UI-003 (design acceptance), Appendix A copy approval (AD-020), device matrix DSF-TC-NF-002 (Phase 05).

## Deferred (outside MVP)
Preferences/LocalStorage, unit switch, offline shell (Phase 04); device matrix, performance (Phase 05); deployment (Phase 06).
