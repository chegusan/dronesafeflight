project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P03-A-fix2 — Fix findings from independent Gemini verification of P03-A.

Worktree: /home/chegusan/SGTraining/DronSafeFlight-p03a, branch `p03-a`, HEAD b43efd7.
Do NOT push, merge, tag, or open PRs. Work only inside this worktree.

Read AGENTS.md first, then apply ONLY these 5 fixes (from `opencode / Google / gemini-4-argon` verification):

1. BLOCKING (`src/App.tsx:35-61`): When place A's forecast is already loaded (`loaded !== null`) and a new place B is requested (`load(place, false)`), do NOT clear `loaded` and do NOT overwrite `location` until `result.ok` is true.
   - If `loaded === null` (initial selection), `setLocation(place)` immediately as before.
   - If `loaded !== null` and the request for B fails (`!result.ok`), A's `location`, `forecast`, attribution link, retrieval time (`retrieved ...`), and forecast age (`Forecast age: ...`) MUST remain visible alongside the error message (`setMessage(errorText(result.error))`), and B's name must NOT appear over A's weather.
   - Only when `result.ok` is true do `setLocation(place)` and `setLoaded({ place, forecast: result.value })` together.

2. BLOCKING (`e2e/dashboard.spec.ts:291-357` + new test):
   - Update `"does not show the previous place forecast after a new place request fails"` to assert BOTH that Cork, Georgia does NOT appear over Cork, Ireland's weather AND that Cork, Ireland's attribution, retrieval time (`retrieved ...`), and forecast age (`Forecast age: ...`) remain visible alongside the HTTP error message.
   - Add an E2E regression test verifying that a slow/out-of-order forecast response for a previous request (place A) is ignored when a newer request (place B) has already been issued and succeeded.

3. SHOULD-FIX (`src/App.tsx:113-121` + `e2e/dashboard.spec.ts`):
   - Change the incomplete-coverage banner to check `assessment?.coverage.complete === false` and use `assessment.coverage.missing.length`.
   - Add an E2E test in `e2e/dashboard.spec.ts` that removes one hourly slot from the mocked forecast fixture and asserts the incomplete-coverage banner is visible.

4. SHOULD-FIX (`e2e/dashboard.spec.ts:75-93,181-202`):
   - In both refresh-failure tests (`"retains previous data after refresh fails"` and `"refresh makes a second request and retains the successful forecast on HTTP failure"`), also assert that the attribution link (`"Weather data by Open-Meteo.com"`), retrieval time (`retrieved ...`), and forecast age (`Forecast age: ...`) remain visible after the refresh failure.

5. NIT (`src/ui/format.test.ts:51-64`):
   - Include `Object.values(statusLabel)` in the forbidden-word unit test scan alongside `copy` and `reasonCopy`.

After editing:
- Run all six gates: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build`, `npm run test:e2e`.
- Update or add `TEST_EVIDENCE` / `TRACEABILITY_MATRIX.md` if needed, and append one concise row to `STATUS.md` (append-only).
- Commit your changes on `p03-a` with a clear commit message.
