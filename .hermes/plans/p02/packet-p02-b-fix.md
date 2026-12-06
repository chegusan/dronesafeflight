project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P02-B-fix — review fixes on branch `p02-b` (worktree `/home/chegusan/SGTraining/DronSafeFlight-p02b`, HEAD 49d81d0). Commits on `p02-b` authorized. No push/merge/tag/PR.
user_intent: P02-B verification (claude_code) returned PASS-WITH-FIXES. Hermes requires these fixes before merge. Implementer `codex`, verifier `claude_code`. Confirm `git status --short` clean and HEAD = 49d81d0 first; else STOP. `cat` if Read is blocked (pre-authorised).

## Step 1 — fix (worker: `codex`)
1. Timezone validity (`src/domain/assessment/windows.ts`), per AD-024 (Hermes amendment of AD-015, 2026-12-06; the rule is stated here in full): `Intl.supportedValuesOf('timeZone')` lists only canonical names (no `UTC`, `Asia/Kolkata` → `Asia/Calcutta`), so it wrongly rejects valid zones; the hard-coded `Europe/Dublin` is a workaround. Replace both with one helper `isValidTimeZone(tz: unknown): boolean` = `typeof tz === 'string' && tz.length > 0` AND constructing `new Intl.DateTimeFormat('en-US', { timeZone: tz })` does not throw (ECMA-402 requires a `RangeError` for an invalid zone — no fallback is involved). Remove `supportedTimezones`.
   RED first: add to `windows.test.ts` that with the filter on, `Asia/Kolkata`, `UTC` and `Europe/Kyiv` are valid (slots not all unavailable) and `''`, `'Not/AZone'` stay invalid. See the valid-zone cases fail before the fix.
2. `windows.test.ts` six-case DAY-001 test: for each case also assert that no window (`favourableWindows`/`pilotReviewWindows`) contains an affected slot time (`start <= t && t < end`). Use a forecast variant where windows exist otherwise (control slots), so the assertion is meaningful.
3. `assess-forecast.test.ts` PROFILE-004 invalid-profile case: also assert the invalid limits are not applied — a slot with gust 3 m/s is not `unfavourable` and has no `gust-10m` reason.
4. Nits: remove the redundant `slot.time >= input.start` (if it is truly redundant — keep it if a test needs it and say so); STATUS row test count → the real `npm test` count; P02-B evidence "Commit / build" → the fix commit SHA via a second tiny `docs` commit; verifier field "Polly → claude_code / Anthropic / Claude Sonnet 5.5 (P02-B verification PASS-WITH-FIXES; fix re-verified)".
Rules: no new deps; no casts (except `as const`), `!`, `any`, `eslint-disable`, `ts-ignore`; no existing `expect` line removed or changed. Gate, each exit 0: typecheck, lint, format, test, build.
Commits: `fix(P02-B): IANA timezone check via Intl (AD-015); window-exclusion and invalid-profile assertions` then `docs(P02-B): evidence commit ids`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
Re-run the five gates. Independently (throwaway test, deleted, tree clean): `assessForecast` with filter on for timezones `Asia/Kolkata`, `UTC`, `America/Nuuk`, `Europe/Dublin` → not all slots unavailable; `''`, `'Not/AZone'`, `'Europe/Atlantis'` → all unavailable, statuses unchanged vs filter off. `git diff 49d81d0..HEAD -- '*.test.ts' | grep -E '^-.*(expect|it\()'` empty. Check items 2–4. No edits.

expected_result: COMMITS / GATES (both runs) / TESTS count / VERIFIER-CHECKS (each → pass/fail, observed) / FINDINGS / VERDICT: PASS | PASS-WITH-FIXES | BLOCKED / IMPLEMENTER / VERIFIER
