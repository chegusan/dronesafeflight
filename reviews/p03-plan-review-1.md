# P03 plan review 1 (cross-vendor)

Plan rev 1 (working tree). Reviewer: Polly → codex / OpenAI, session c2799904c5334934b63d98632b682b33. Verbatim relay.

VERDICT: REJECT (reviewed by `codex`, OpenAI). The plan needs a rev 2 that fixes the 4 blocking items below.

**BLOCKING**

1. **DST test (§ Behaviour contract 5 / P03-B, DSF-TC-FCT-003).**
   - The test fixes the clock at `2027-03-27T12:10Z`. The named `forecast-dst.json` shares the Cork fixture's 2026 grid, which starts at `1796482800`. No slots cover 2027-03-28, so the test cannot show DST behaviour.
   - Replace with: "Use a DST forecast fixture whose hourly slots span 2027-03-28 in Europe/Dublin and whose retrieval instant is consistent with the fixed clock; assert local labels skip 01:00 across the spring-forward transition."

2. **WINDOW-002 fixture (§ P03-B).**
   - The Cork fixture has temperature 0 °C and visibility 0 in every slot. Both rate Unfavourable at 10 m, so it can never produce a favourable window.
   - Replace with: "Use a fixture variant with at least two consecutive daylight slots whose critical readings satisfy the 10 m Favourable rules (including temperature and visibility), with no Unfavourable or missing critical values; assert a favourable window at 10 m and a pilot-review window at 120 m."

3. **Refresh failure (§ Behaviour contract 3 / P03-A, DSF-TC-WEA-004).**
   - The plan shows only the age on refresh failure. D-011 requires source, retrieval time and age to stay visible with the retained forecast.
   - Replace with: "On refresh failure, retain only the last valid in-memory forecast and keep its source, retrieval time, and age visible alongside the failure message."

4. **Expired slots (§ Behaviour contract 4–5 / P03-B).**
   - The plan doesn't say how expired slots are excluded from the visible 72-hour forecast while keeping the 73-sample coverage contract. At the fixed clock (`1796483869000`) the first grid hour is already partly elapsed.
   - Replace with: "Display only forecast periods within the requested rolling horizon; label missing in-horizon slots 'No data', and do not present expired periods as selectable forecast hours or window candidates. Keep coverage reporting tied to the approved 73-sample contract."

**SHOULD-CHANGE**
- **Geolocation test:** `context.grantPermissions([])` can behave differently across browsers. Use an explicit browser-context denial or a deterministic geolocation stub. Assert there is no request on load, then test manual search after denial.
- **DST wording:** "DST shown correctly" belongs in a time-zone-specific test with a matching fixture. The `localTime` unit test should stay a formatter check.
- **Forecast limitation copy:** Show the SRS-FCT-006 limitation wherever longer-range forecasts appear, not only wherever windows are shown.
- **Format gate:** The plan lists a "format" gate, but `package.json` has no format script. Run `npx prettier --check` on the changed files, or drop the gate.
- **Timeout case:** DSF-TC-UI-005 includes a timeout, but the error-state tests don't cover it. Add a deterministic timeout route or stub and assert its message.
- **Input coverage:** DSF-TC-UI-001 checks one viewport and a keyboard path. Touch and desktop input are MUST. Add a desktop width and a touch check, or leave the manual half open with evidence.
- **Live smoke:** "Works with mocked and live data" is vague. Keep the live run as smoke evidence only, with no live data in automated UI tests.
- **Hostile text:** Render provider and location text as plain text only. Add a regression test with hostile text.

**AD-REVIEW**
- **AD-018:** OK
- **AD-019:** OK
- **AD-020:** NOT-CONSERVATIVE. The Appendix A copy is only proposed and owner approval is still pending. Delegation doesn't approve the wording.
- **AD-021:** NOT-CONSERVATIVE. SRS-DAT-007 is only a SHOULD. But deferring all unit switching leaves the display half of DSF-TC-DATA-002 as N/A and the display-unit behaviour of SRS-DAT-002 uncovered.
- **AD-022:** OK
- **AD-023:** OK
- **Tailwind and Testing Library:** The reviewer did not address whether leaving them out contradicts TECH_STACK. That question is still open.

**NITS**
- A 60 s timer should only refresh what's displayed. Assessment results should change only when the new `now` is passed into the assessment.
- Seven UI components plus an `App.tsx` that owns the state is fine for the MVP, provided state transitions stay explicit.
- P03-A and P03-B can be built as separate packets. But P03-B needs P03-A's location, forecast loading and test harness, so gate P03-B on P03-A passing.

**REVIEWER:** `codex-native` / OpenAI. The report named the model "GPT-6" and the reviewer as "Polly". I took the model name from the report and haven't checked it.

I didn't re-check the codex findings against the repo, so confirm blocking items 1 and 2 against the fixture files when you revise.

## Hermes response (plan rev 2) — claims checked against the fixtures
- B1 partly wrong: `forecast-dst.json` hourly grid is 1806148800…1806408000 (2027-03-27T12Z…03-30T12Z), not the Cork grid; only its `daily` block is from December. Test rewritten with exact epochs and a note that daylight is irrelevant to labels.
- B2 confirmed: both fixtures carry 0 for every hourly value (0 °C → Caution, 0 m visibility → Unfavourable). Added a `favourable` route transform in `e2e/helpers.ts`; raw fixtures not used for favourable cases.
- B3 adopted (source, retrieval time and age stay visible on refresh failure).
- B4 clarified: the timeline is the D-012 grid; the first hour is the current, partly elapsed hour, which D-012 defines as not expired (`t + 1 h > now`); earlier hours never shown.
- SHOULD: geolocation stub via `addInitScript` (adopted); limitations copy next to the timeline (adopted); format gate — `package.json` already has `"format": "prettier --check ."` (reviewer claim wrong, gate kept); timeout E2E via a never-fulfilled route (adopted); touch + desktop widths (adopted); live smoke evidence-only (adopted); hostile text test (adopted).
- AD-020 kept: the delegation covers MVP decisions; copy isolated in `copy.ts`, owner approval stays open and is listed at the exit gate.
- AD-021 changed: in-memory unit select added; DATA-002 display half now tested.
- Tailwind/Testing Library: omissions are logged deviations (AD-018/AD-019) for owner review, not silent.
- Nits adopted (tick only updates `now`; P03-B gated on P03-A merge).
