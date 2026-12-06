# P02-A review (slot assessment, profiles, limits)

Range: p02-a-base..f2b92ac. Implementer: Polly → codex / OpenAI / GPT-6. Verifier: Polly → claude_code / Anthropic / Claude Sonnet 5.5 (independent §9 boundary tests written before reading the code; session ec84e4901fc44a4bb85b4988ede941f2).

## Verification 1 (verbatim)

COMMIT: f8f7a863db7f9ed1641e09b786273edd23261905 (branch `p02-a`, not pushed, merged or tagged, and no PR opened)

FILES (`git diff --stat p02-a-base..p02-a`): 22 files, +1093 / −15.
- **Code:** `src/domain/assessment/{types,limits,assess}.ts`, `src/domain/assessment/__fixtures__/slot.ts`, `src/domain/drone/profiles.ts`.
- **Tests:** `assess-slot.test.ts`, `limits.test.ts`, `profiles.test.ts`.
- **Records:** `STATUS.md`, `TRACEABILITY_MATRIX.md`, and 12 files under `TEST_EVIDENCE/`.

TESTS: Full suite is 25 passed, 0 failed, across 6 files. 14 of the 25 are P02-A `it` blocks: 11 in `assess-slot.test.ts`, 1 in `limits.test.ts`, 2 in `profiles.test.ts`. The implementer's reports and records call this "25 test functions", but the verifier says they are 25 collected cases (14 P02-A, the rest Phase 01). I haven't re-collected it.
RED evidence: after adding typed stubs, the first run failed on 13 assertions across 14 tests. They were assertion failures, not import errors.

GATES (typecheck, lint, format, test, build):
- Implementer: all exit 0.
- Verifier re-run: all exit 0.

IMPLEMENTER: codex / OpenAI / GPT-6 (Codex), in the `../DronSafeFlight-p02a` worktree.

VERIFIER-BOUNDARY-TESTS: all pass. They were written from SAFETY_RULES §9 before the verifier read the implementation, run in a throwaway `verifier.test.ts`, then deleted. `git status --short` was empty afterwards.
- **SR-WIND-002:** 20/3.6 is caution and 30/3.6 is unfavourable. The values just below each threshold fall in the lower band. 30/3.6 is also unfavourable at 80 m and 120 m.
- **SR-UNIT-001:** 19.9, 20 and 30 km/h give favourable, caution and unfavourable. The literal 5.5555555555555555 m/s classifies the same as 20/3.6.
- **SR-GUST-002:** 25/3.6 is caution and 35/3.6 is unfavourable. The values just below each threshold fall in the lower band.
- **SR-RAIN-003:** 0 mm is favourable. 0.01 mm and `Number.MIN_VALUE` are unfavourable. Weather code 61 with 0 mm is favourable. Missing precipitation is insufficient.
- **SR-RAIN-004:** 19.9 is favourable, 20 and 59.9 are caution, 60 is unfavourable. Missing probability leaves the slot favourable.
- **SR-TEMP-002:** −10.0001 is unfavourable, −10 is caution, 4.9999 is caution, 5 and 35 are favourable, 35.0001 and 40 are caution, 40.0001 is unfavourable.
- **SR-VIS-002:** 1999.9 is unfavourable, 2000 is caution, 4999.9 is caution, 5000 is favourable.
- **SR-ALT-006:** an all-favourable slot is favourable at 10 m and caution at 80 and 120 m, with `gust-unknown-at-altitude`. A 35/3.6 gust at 120 m is unfavourable.
- **SR-STALE-001:** the ageing band gives caution and the stale band gives insufficient. Stale with 1 mm precipitation is unfavourable and carries both `precipitation` and `forecast-stale`. The exact 120 min / 120 min + 1 s edge was not run. The verifier's probe output was lost, so it relies on reading `assess.ts:19-26`.
- **SR-PRIORITY-001/002:** 1 mm precipitation with a missing temperature is unfavourable and keeps `missing-critical`. Each missing critical field gives insufficient. Missing visibility or probability does not.

Other checks passed:
- **Grep:** `src/domain` has no casts other than `as const`, no `!.`, `any`, `eslint-disable`, `@ts-ignore`, `Math.round` or `toFixed`. There is one `Math.floor` at `assess.ts:22`, which plan rule 8 prescribes.
- **Purity:** no impure calls in `assessment/` or `drone/`.
- **Thresholds, reasons, facts:** thresholds are expressions, reason fields and order match plan rule 9, and the profile facts match D-010 byte for byte.
- **Diff scope:** the diff contains only allowed files.

FINDINGS:
1. SHOULD-FIX, `assess.ts:131-156`: a `NaN` precipitation or visibility reading with `ok: true` is not caught. It falls through every comparison and counts as favourable, but SR-DATA-001 says it must give Insufficient data. The Phase 01 adapter guards finiteness at `forecast.ts:94`, so this is a domain-level gap, not a live bug. Add a `Number.isFinite` check in `checkReading` and a test for it.
2. SHOULD-FIX, `assess.ts:130-153` and `212-237`: negative precipitation and unknown weather codes push a reason, then pop and replace it. This relies on `reasons[reasons.length-1]` being its own push and duplicates the code 95/96/99 condition. Behaviour is correct today. Let `classify` return the reason `code` directly.
3. NIT, `assess.ts:278`: `slotDurationMs()` is exported and unused, and `hourMs` is otherwise unused.
4. NIT, `profiles.ts:96-102`: `validateProfile` accepts a degenerate temperature range, such as `minTempC` above 35, or 38 with `maxTempC` 39. This fails safe, because the favourable band is empty.
5. NIT, `limits.test.ts`: one `it` covers several plan behaviours. Gust tightening and the AD-013 caution-band rule are not asserted.
6. NIT, `TEST_EVIDENCE/` and RTM records: each evidence file says "Commit / build: … before commit" instead of carrying `f8f7a86`. The verifier line still reads "pending" and needs this report. `DSF-TC-SAFETY-AC-001` and `DSF-TC-ASM-004` correctly stay Not Run.

VERDICT: PASS-WITH-FIXES. There are no BLOCKING findings. Findings 1 and 2 should be fixed in P02-A or before P02-B builds on `assessSlot`.

VERIFIER: claude_code / Anthropic / Claude Sonnet 5.5.

Not launchable on this host, so not used: cursor (`binary-missing`) and opencode and pi (`version-too-low`). Cross-review still ran with codex as implementer and claude_code as verifier.

## Hermes decision on verification 1
Finding 1 is a safety-invariant gap (malformed critical data could yield Favourable or Unfavourable at domain level: NaN precipitation/visibility → Favourable, NaN wind → Unfavourable); the adapter blocks it today, but the domain must not rely on that. Required before merge, with findings 2, 3, 5, 6 → fix packet `.hermes/plans/p02/packet-p02-a-fix.md` (codex), re-verified by claude_code. Finding 4 (degenerate temperature range accepted) accepted: fails safe (empty Favourable band).

## Fix verification (session 8ebd5669a66c4382b1664c7b10e31860): PASS
8c36bfc + f2b92ac. Non-finite readings handled once in `checkReading` (assess.ts:60); 36 NaN/±Infinity cases × field × altitude pass (critical → insufficient `missing-critical`; optional → unchanged + info); single-reason classify; unused export removed; gust/caution-band limit assertions added; evidence carries SHAs; no removed `expect`/`it(` lines.

## Hermes review (Anthropic / Claude Opus 5.5)
Gates re-run on f2b92ac: typecheck, lint, format, test (26/26), build — all exit 0. 0 removed assertion lines vs base.

VERDICT: PASS. Merged to main.
