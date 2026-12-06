# P02-B review (forecast assessment, coverage, windows, daylight)

Range: p02-b-base..dcb4c0d. Implementer: Polly → codex / OpenAI / GPT-6. Verifier: Polly → claude_code / Anthropic / Claude Sonnet 5.5 (independent window/daylight checks written before reading the code).

## Verification 1 (session 1ee4eede2de347c5bf7571b3610ee61b, verbatim)

COMMIT
- `49d81d0fdc001c3fa84ca78fb2e7e4fdd451a007` on branch `p02-b`, message `feat(P02-B): forecast assessment, coverage, windows and daylight filter (D-003, D-009, D-012, SR-WIN, SR-DAY)`.
- Not pushed, merged, tagged or PR'd. The worktree is `../DronSafeFlight-p02b`, and it is clean.

FILES
- Edited `src/domain/assessment/assess.ts`, adding `assessForecast`. The change is additive, and `freshnessOf` and `assessSlot` are unchanged.
- New `src/domain/assessment/windows.ts` (`findWindows`, `daylightOf`).
- New `src/domain/assessment/assess-forecast.test.ts` and `windows.test.ts`.
- One evidence file each for the four ★ IDs: WINDOW-001, WINDOW-002, DAY-001, PROFILE-004.
- RTM rows moved to "Pass — unit". The integration, component and E2E halves stay "Not Run".
- One STATUS handoff row.

TESTS
- 33 test functions across 8 files (same `npm test` run for the implementer and the verifier). All pass.
- RED: before implementing, `npx vitest run assess-forecast.test.ts windows.test.ts` failed 7 test functions at runtime, because `assessForecast` didn't exist. That matches the 7 new `it` blocks. No RED log was stored, so I couldn't check it independently.

GATES
- Implementer: `npm run typecheck`, `lint`, `format`, `npm test` and `build` all exited 0.
- Verifier re-run: the same five gates all exited 0.

IMPLEMENTER
- `codex`.

VERIFIER-INDEPENDENT-CHECKS
The verifier wrote its throwaway test before reading the implementation, then deleted it. `git status` was clean afterwards.

| # | Check | Result | Observed |
|---|---|---|---|
| 1 | F F C F F at 10 m | pass | 2 Favourable windows and 1 Pilot-review window |
| 2 | Same data at 120 m | pass | 0 Favourable, 1 Pilot-review, `noFavourableWindow` true |
| 3 | Gap between two favourable runs | pass | No bridging, including a slot removed from the array |
| 4 | Stale freshness | pass | 0 windows |
| 5 | `profile: null` + 1 mm precip | pass | Unfavourable, with both `precipitation` and `no-profile` reasons |
| 6 | Filter on, sunrise inside the hour | pass | Slot excluded, not unavailable; statuses equal the filter-off run |
| 7 | Invalid timezone (`"Not/AZone"` and `""`) | pass | All 73 slots unavailable; statuses unchanged |
| 8 | Removed P02-A assertions (`git diff … \| grep`) | pass | No output |
| 9 | `src/domain` greps | pass | No `as` casts other than `as const`, no non-null `!`, no `any`, no `eslint-disable`, no `ts-ignore` |

Those cases passed on the second run. The first run of cases 3 and 7 failed because the verifier put `retrievedAt` before the fixture grid, and it fixed that itself.

FINDINGS
- BLOCKING: none.
- SHOULD-FIX:
  1. `windows.ts:5-8,17-20`: the timezone check is a membership test on `Intl.supportedValuesOf("timeZone")` plus a hard-coded `Europe/Dublin`.
     - On this Node it wrongly rejects valid zones such as `Asia/Kolkata`, `UTC`, `Europe/Kyiv` and `America/Nuuk`. The repo ships a Kolkata fixture.
     - The failure is safe: all slots become unavailable and daylight is never inferred. It still contradicts AD-015's "not a valid IANA zone".
     - Suggested fix: validate by resolving the zone in a try/catch plus a non-empty string check, and add tests for `Asia/Kolkata` and `UTC`.
     - The verifier would fix this before Phase 03, and treat it as blocking if valid-zone behaviour counts as part of the AD-015 contract.
  2. `windows.test.ts:169-294`: the six-case DAY-001 test doesn't assert that no window contains an affected slot. The verifier confirmed the behaviour itself, but the committed test doesn't pin it.
  3. `assess-forecast.test.ts:~108-114`: the PROFILE-004 invalid-profile case only checks that the last reason is `profile-invalid`. It should also assert that the invalid limits aren't applied, for example that a slot with a 3 m/s gust is not Unfavourable.
- NIT:
  - The STATUS row says "7 tests" while the evidence files say 33.
  - The evidence "Commit / build" field says "p02-b working tree" instead of citing 49d81d0.
  - `windows.ts:~68`: `slot.time >= input.start` is redundant.
  - The ASM-004 string match against the SAFETY_RULES header is still a review-half item, Not Run.

VERDICT: PASS-WITH-FIXES. The code and gates are clean. The fixes are the timezone check (finding 1) and two small test additions (findings 2 and 3). I haven't dispatched them. Do you want a fix task for them on `p02-b`, or will you take them to Phase 03?

VERIFIER
- `claude_code`, a different vendor from the implementer.
- `opencode`, `cursor` and `pi` can't run on this host (version too low or binary missing), so they weren't used.


## Hermes decision on verification 1
Finding 1 confirmed on Node (`Intl.supportedValuesOf` is canonical-only: `UTC`, `Asia/Kolkata`, `Europe/Kyiv` rejected; `Europe/Dublin` hard-coded as a workaround). Rev 4's "don't rely on Intl throwing" wording caused it; amended by AD-024 (ECMA-402 mandates RangeError). Findings 2, 3 and nits → fix packet `.hermes/plans/p02/packet-p02-b-fix.md`.

## Fix verification (session dd81f013889c498f89117e0bc27b677c, verbatim)

**COMMITS**
- `442c25f`: `fix(P02-B): IANA timezone check via Intl (AD-015); window-exclusion and invalid-profile assertions`.
- `dcb4c0d`: `docs(P02-B): evidence commit ids`. This is HEAD, and `49d81d0` is its grandparent.
- Nothing was pushed, merged, tagged or opened as a PR.

**GATES**
- Codex run: typecheck, lint, format, test and build all passed.
- `claude_code` re-run: all five exit 0.

**TESTS**
- `npm test` runs 8 files and 34 tests. The STATUS row also says 34.

**VERIFIER-CHECKS**

| # | Check | Result | Observed |
|---|---|---|---|
| 1 | Five gates | pass | All exit 0, count matches STATUS. |
| 2 | Timezone behaviour with filter on | pass | See table below. |
| 3 | No `expect`/`it(` lines removed in `*.test.ts` | pass | The grep on `49d81d0..HEAD` is empty. |
| 4 | DAY-001 window exclusion | pass | `windows.test.ts:270-277` asserts no affected slot lies in a favourable or pilot-review window. |
| 5 | PROFILE-004 invalid profile | pass | A 3 m/s gust slot is not `unfavourable` and has no `gust-10m` reason. |
| 6 | `isValidTimeZone` and rules | pass | Matches the rule you gave. `supportedTimezones` and the Dublin hardcode are gone. No casts other than `as const`, no `!`, `any`, `eslint-disable` or `ts-ignore`, and no new deps. |
| 7 | STATUS and evidence nits | partial | Test count, the evidence fix SHA (`442c25f`), the verifier field and the commit messages are correct. The AD-024 reference is the problem (finding 1). |

Timezone results (73 slots per run). Statuses were identical with the filter on and off in all seven cases. The throwaway test was deleted and the tree is clean.

| Timezone | Unavailable slots |
|---|---|
| `Asia/Kolkata` | 0 |
| `UTC` | 0 |
| `Europe/Dublin` | 0 |
| `America/Nuuk` | 14 |
| `''` | 73 |
| `Not/AZone` | 73 |
| `Europe/Atlantis` | 73 |

- **RED run:** Before the fix, `Asia/Kolkata` was marked unavailable. One test failed and seven passed.
- **Redundant check:** Codex removed `slot.time >= input.start`. `assessForecast` builds its slot grid starting at `input.start`, so the check was redundant.
- **Control slots (check 4):** The four sunrise/sunset cases have control slots with real windows. In the three timezone cases every slot is affected, so the exclusion assertion is trivially true there. The existing enabled-versus-disabled comparison covers those cases.

**FINDINGS**
1. **Non-blocking:** The STATUS row cites "AD-024", but `AGENT_DECISIONS.md` has no AD-024 entry. The commit message and code cite AD-015, as the packet specified. Either add AD-024 to `AGENT_DECISIONS.md` or reword the STATUS row to AD-015. Neither is done yet.
2. **Minor:** The "P02-B-fix" STATUS row replaced the original P02-B row, so that row is gone from the table. This may be intended.
3. **Open:** `America/Nuuk` loses 14 slots, not all 73. The verifier suspects the fixture's `daily` entries don't cover every Nuuk local date, but didn't confirm it.

**VERDICT: PASS-WITH-FIXES.** The code and tests are correct and all gates are green. The only item left is the AD-024 reference above. I haven't touched it. I can make the one-token docs edit as a third commit if you want.

**IMPLEMENTER:** `codex`.
**VERIFIER:** `claude_code` (Anthropic, Claude Sonnet 5.5), a different vendor from the implementer.


## Hermes review (Anthropic / Claude Opus 5.5)
- Gates re-run on dcb4c0d: typecheck, lint, format, test (34/34), build — all exit 0; 0 removed assertion lines vs p02-b-base.
- Fix finding 1 (AD-024 missing from AGENT_DECISIONS): resolved — AD-024 is added in the Phase 02 close commit on main.
- Fix finding 2: the fix overwrote the original P02-B handoff row; restored (handoff log is append-only).
- Fix finding 3 (America/Nuuk: 14 of 73 slots unavailable): expected — the fixture's `daily` dates are Dublin midnights, so some Nuuk local dates have no matching day; unavailable is the fail-safe result.

VERDICT: PASS. Phase 02 exit gate met (all ★ unit tests Pass with evidence; independent cross-vendor boundary tests). Phase 02 signed off under delegation (AD-004).
