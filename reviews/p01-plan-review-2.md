# P01 plan review 2 (cross-vendor re-review of rev 2)

Reviewer: Polly → codex / OpenAI / GPT-6, session 6e018b6bdf65400f8499895644463884. Verbatim relay.

VERDICT: REJECT

Codex re-reviewed plan rev 2 and found three new blocking items. It rejected the plan because one earlier item (B8) is still unresolved. I haven't checked its claims against the plan myself.

**PER-ITEM**
- **B1:** ACCEPTED-DEFERRAL. AD-011 defers D-006 criticality to Phase 02, the first phase that uses it. The `Reading` shape keeps availability states without assigning criticality now.
- **B2:** RESOLVED. Rules 1 and 5 now cover non-integer timestamps, duplicates, off-grid epochs, missing grid points and unordered input.
- **B3:** RESOLVED. Incomplete coverage returns `{ ok: true }`, and consumers must check `coverage.complete`.
- **B4:** RESOLVED. Rule 3 treats an absent or structurally invalid `current` or `daily` block as leniently unavailable. The empty `daily.time` case is a new gap, listed below.
- **B5:** RESOLVED. Rule 4 gives exact unit strings and checks units only for fields present in the payload.
- **B6:** RESOLVED. P01-A names one `tsconfig.json` with valid `tsc --noEmit -p tsconfig.json` commands, and `npm test` is deferred to P01-B.
- **B7:** RESOLVED. Zod and Vitest move to P01-B, and the lint guard uses `eslint --stdin`, so no throwaway file is needed.
- **B8:** NOT RESOLVED. See blocking item 1.

**BLOCKING (new)**
1. **B8, rules 2–4 and the `CurrentConditions` contract and test.**
   - **Problem:** DATA_SOURCES §4 lists `current.is_day` as a boolean, but the plan types it as `Reading` and says all values are finite numbers. The mapping test doesn't say how a boolean is represented, so the executor would have to invent that.
   - **Replacement text:** "Represent `current.is_day` as `boolean | null` (missing, null, malformed, or non-boolean → `null`); do not coerce it to a number. For all other requested `current` fields, use the rule 2 `Reading` mapping. The DATA-001 mapping test asserts `current.is_day` for `true`, `false`, missing, null, and a non-boolean value. `requestUrl` is the canonical record of the exact request parameters; do not add a separate parameter object."
2. **B4 completeness, rule 3.**
   - **Problem:** The plan doesn't say whether an empty `daily.time` array is valid or how it maps.
   - **Replacement text:** "For `daily`, an empty `time` array is structurally valid and maps to `daily: []`; a non-empty integer `time` array maps one entry per epoch when both `sunrise` and `sunset` arrays have matching lengths."
3. **P01-A and P01-B gate, package scope.**
   - **Problem:** The P01-A typecheck includes `playwright.config.ts`, and the plan forbids packages outside its list, such as `@types/node`. The plan doesn't say how that config gets its Node types, so the gate could force the executor to stop.
   - **Replacement text:** "Keep `playwright.config.ts` JavaScript-free of Node-only imports and types; if the listed packages do not typecheck this configuration, exclude it from `tsconfig.json` and rely on Playwright's own configuration loader."

**SHOULD-CHANGE**
- **Hand-checked test cases:** Codex walked these arithmetically and they match the stated results.
  - **Duplicate:** both copies of slot 4's epoch are excluded, so the result shows duplicate(t4) with missing t4 and t5.
  - **Unordered:** one unordered problem, the slots are sorted, and coverage stays incomplete.
  - **+1800 s:** the result is one unexpected epoch plus one missing.
  - **Kolkata:** the fixture epochs sit at half-hour offsets, so all 73 are off-grid and all 73 expected epochs are missing.
  - **DST (Dublin):** 73 hourly epochs, each 3,600,000 ms apart across the change, so coverage is complete.
- **Cork fixture:** The sunrise value `1796459068000` can't be checked from the plan. The plan doesn't give the daily arrays' contents, so the assertion isn't hand-verifiable. State the source seconds value and the daily arrays in the fixture.
- **P01-A gate:** `.prettierignore` excludes only `*.md` and build directories. The lint and format commands run repo-wide, so the listed files alone don't show they will pass. Codex rates this an operational risk, not a blocker.

REVIEWER: Codex / OpenAI / GPT-6, run through polly (the roster preflight confirmed codex was available).

## Hermes response (plan rev 3)
- New B1 (`is_day`): adopted `boolean | null`, but mapped from the provider's real values (`1`/`0`, probed) rather than "non-boolean → null", which would null every real response. Test covers 1, 0, missing, null, 2. `requestUrl` sentence adopted verbatim.
- New B2 (empty `daily.time`): adopted verbatim.
- New B3 (Node types): configs excluded from `tsconfig.json`, `skipLibCheck: true`, no Node-only imports; STOP rule for unlisted packages kept.
- SHOULD-CHANGE: daily arrays now stated in the fixture spec; `.prettierignore` widened.
