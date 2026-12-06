# P01-B review (Open-Meteo adapters)

Range: p01-b-base..9902da4 (+ Hermes fix commit). Implementer: Polly → codex / OpenAI / GPT-6. Verifier: Polly → claude_code / Anthropic / Claude Sonnet 5.5 (session 1f2e6cef318041ff89312e3e0999650e).

## Verifier report (verbatim)

COMMIT: 9902da446606276deb1088993f68e9724c326911 on `p01-b`. Nothing was pushed, merged, tagged or opened as a PR.

FILES: `git diff --stat p01-b-base..p01-b` shows 20 files, +1964/−11.
- **Plan list:** `src/adapters/openmeteo/{errors,forecast,geocoding}.ts`, the two adapter test files, the 4 fixtures, `src/domain/weather/types.ts`, `src/domain/location/types.ts` and its test.
- **Records and package files:** `package.json`, `package-lock.json`, `TRACEABILITY_MATRIX.md`, `STATUS.md`, 3 `TEST_EVIDENCE` files.
- **Outside the plan list:** `vite.config.ts` (see finding 2).

TESTS: 11 passed, 0 failed (3 files: 7 forecast, 3 geocoding, 1 types). Playwright 1 passed.
- **RED evidence (codex, self-reported):** before implementation, 10 assertions failed and 1 test passed. The verifier couldn't confirm the tests were written red first.

GATES (all exit 0, from both the implementer's and the verifier's runs): `npm run typecheck`, `lint`, `format`, `test`, `build`, `test:e2e`. The worktree was clean afterwards.

PACKAGES: only `vitest@5.1.2` and `zod@4.6.7` are new. The other packages are the P01-A set: react 19.3.1, react-dom 19.3.1, vite 7.3.8, typescript 5.9.3, eslint 9.39.5, prettier 3.10.2, playwright 1.65.2 and related plugins.

IMPLEMENTER: Codex (`codex-native`) / OpenAI / GPT-6.

VERIFIER-INDEPENDENT-CHECKS (the verifier ran its own script against `forecast-cork.json`):

| Check | Result | Observed |
|---|---|---|
| Duplicate epoch | pass | `duplicate` plus `missing`; both copies excluded, 71 slots remain |
| Off-grid +1800 s | pass | `unexpected` and `missing`, `complete=false` |
| `wind_gusts_10m`: `0`, `null`, absent, `"abc"` | pass | `{ok:true,value:0}`, `reason:"null"`, `reason:"absent"`, `reason:"malformed"` |
| `km/h` unit | pass | `{kind:"units"}` |
| HTTP 400 `{error:true,reason}` | pass | `{kind:"provider",status:400,message:"Latitude must be in range"}` |
| Timeout | pass | `{kind:"timeout"}` |

- **Extra checks (all passed):**
  - An adjacent swap gives `unordered`.
  - A length mismatch gives `schema`.
  - A rejected fetch gives `network`.
  - HTTP 500 gives `http`/500.
  - Latitude 95 gives `invalid-input` without calling fetch.
  - A 250-character provider reason is cut to 200.
- **Static greps over `src`:** no `as` casts (except `as const`), `!.`, `any`, `eslint-disable` or `ts-ignore`. `src/domain` has no react, zod or clock use.

FINDINGS:
1. **SHOULD-FIX:** `forecast.test.ts:166` and `:271` (also `:72`, `:339`; `geocoding.test.ts:29`, `:60`). The plan says one `it` per bullet. The DATA-003 and DATA-004 tests each hold many scenarios in one `it`, so one failing assertion hides the rest. The behaviour itself checks out.
2. **SHOULD-FIX:** `vite.config.ts:1,7`. It's outside the P01-B file list. The change imports from `vitest/config` and adds `test.include`, and it's probably needed to run vitest. It needs a recorded deviation.
3. **NIT:** `package.json:36`. `"type": "module"` is not in the plan, but you asked for it.
4. **NIT:** `package.json:35`. zod is installed but no file imports it, because the adapters validate with hand-written type guards. Either use it or drop it.
5. **NIT:** `forecast.ts:127-130`. Any unexpected key in `hourly`, `current` or `daily` triggers a `units` error. That is stricter than Rule 4 and could break on a new provider field.
6. **NIT:** `errors.ts:58`. An HTTP 2xx with `{error:true,reason}` carries no `status`, which matches Rule 6.

VERDICT: PASS-WITH-FIXES. There are no blocking issues. Findings 1 and 2 should be fixed or recorded as deviations before merge. The merge is yours.

VERIFIER: Claude Code / Anthropic / Claude Sonnet 5.5 (`claude-sonnet-5-5`).

`opencode`, `pi` and `cursor` couldn't launch on this host (`version-too-low` for `opencode` and `pi`, `binary-missing` for `cursor`). Cross-vendor review still ran with `claude_code` against the `codex` implementation.

## Hermes review (Anthropic / Claude Opus 5.5)
- Gates re-run on 9902da4: typecheck, lint, format, test (11/11), build, test:e2e — all exit 0. No casts/`!`/any/eslint-disable/ts-ignore in `src`.
- Live check not covered by the suite: a throwaway test ran `fetchForecast` + `searchPlaces` against the real API (Cork) → `ok`, `coverage.complete === true`, >1 place. File deleted; tree clean.
- Finding 1 (several scenarios per `it`): accepted — the plan asked for one `it` per bullet; every sub-case is asserted. Upgrade path: split if a failure ever hides another.
- Finding 2 (`vite.config.ts` outside list): accepted deviation — `vitest/config` import + `test.include` is the minimum Vitest needs; server binding unchanged (127.0.0.1).
- Finding 4 (zod unused): fixed — `npm uninstall zod` (AD-017); all six gates re-run, exit 0.
- Finding 5 (unknown key in a block → `units` error): accepted — stricter than rule 4 but fails safe (an error is shown, never Favourable); live response passes.
- Evidence verifier fields completed.

VERDICT: PASS. Phase 01 exit gate met (CORS evidence, DATA-003/004 ★ Pass, cross-vendor verification). Phase 01 signed off under delegation (AD-004).
