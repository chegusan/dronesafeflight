project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P02-B — Forecast assessment, coverage, windows, daylight (TDD). Base tag `p02-b-base` (= P02-A merged).
user_intent: Owner (Agus) delegated automatic mode; Phase 02 authorized. Plan `.hermes/plans/p02/PLAN.md` rev 4 APPROVED. Implement ONLY "### P02-B — Forecast assessment, coverage, windows, daylight (TDD)" with "Contracts (binding)", rules 10–13 and AD-013…AD-016 as written in the plan. This Hermes desktop session is the only orchestrator. Commits on branch `p02-b` are authorized. Do NOT push, merge, tag or open a PR.

## Setup
`git -C /home/chegusan/SGTraining/DronSafeFlight worktree add -b p02-b ../DronSafeFlight-p02b p02-b-base`, then `npm ci`. Work only there. Do NOT use or modify `../DronSafeFlight-p02` (stale, other session). If the Read tool is blocked by a hook, use `cat`/`sed -n`/`grep` — pre-authorised.

## Step 1 — implement (worker: `codex`)
Read first: AGENTS.md ("Safety invariants"), DECISIONS D-003, D-004, D-009, D-012, SAFETY_RULES §2, §5, §6, AGENT_DECISIONS AD-005, AD-013…AD-016, the plan, and the P02-A code (`src/domain/assessment/*`, `src/domain/drone/profiles.ts`).
Binding rules:
- No new dependencies. Files: edit `src/domain/assessment/assess.ts` (add `assessForecast`; `freshnessOf`/`assessSlot` behaviour unchanged — existing P02-A tests must pass untouched), new `src/domain/assessment/windows.ts` (`findWindows`, `daylightOf`), new tests `assess-forecast.test.ts`, `windows.test.ts`. Forecast inputs built in-test from the P01 Cork/DST fixtures via `parseForecast`; hand-built `Forecast` objects only where the schema forbids the case (absent/empty timezone).
- Timezone validity is an explicit check (e.g. `Intl.supportedValuesOf('timeZone')` membership or an equivalent explicit test) — never rely on `Intl` throwing or its fallback (AD-015). `Intl` is allowed in the domain; clock/network/storage are not.
- Profile null/invalid: weather assessed with `DEFAULT_LIMITS`, plus one Insufficient `no-profile`/`profile-invalid` reason per slot appended after the check-order reasons (rule 10).
- Windows: consecutive = exactly 3 600 000 ms apart; Favourable and Pilot-review per AD-016, each ≥ 2 slots; reasons dedup by `code + field`, first occurrence kept, order of first occurrence; `noFavourableWindow = favourableWindows.length === 0`.
- Every test bullet of the P02-B section (incl. all six DAY-001 affected-input cases with their control slots, and the PROFILE-004 control case) is written first and seen failing on an assertion; summarise RED evidence.
- Never: `as` casts (except `as const`), non-null `!`, `any`, `eslint-disable`, `@ts-ignore`, skipped tests, weakened or edited P02-A assertions.
- Records: RTM status for P02-B test IDs (Pass only if run green; component/E2E halves "Not Run — Phase 03"); one evidence file per ★ ID; STATUS one handoff row.
- Gate, each exit 0: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build`.
- Commit: `feat(P02-B): forecast assessment, coverage, windows and daylight filter (D-003, D-009, D-012, SR-WIN, SR-DAY)`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
BEFORE reading the implementation: read D-003, D-009, D-012, SAFETY_RULES §6, AD-015/AD-016, and write a throwaway `src/domain/assessment/verifier.test.ts` covering: F F C F F at 10 m (2 Favourable + 1 Pilot-review), same data at 120 m (0 Favourable, ≥1 Pilot-review, `noFavourableWindow`), a gap between two favourable runs (no bridging), stale freshness (0 windows), `profile: null` + 1 mm precip (Unfavourable with both reasons), filter on with sunrise inside the hour (slot excluded, not unavailable), invalid timezone (all slots unavailable, statuses unchanged). Run, record results, DELETE the file, confirm clean tree. Then review the code + tests; re-run the five gates; `git diff p02-b-base..p02-b -- src/domain/assessment/*.test.ts | grep -E '^-.*(expect|it\()'` must show no removed P02-A assertions; grep `src/domain` for casts/`!.`/`any`/`eslint-disable`/`ts-ignore`. No edits.

expected_result: one final message:
COMMIT / FILES / TESTS (counts + RED summary) / GATES (implementer + verifier exit codes) / IMPLEMENTER / VERIFIER-INDEPENDENT-CHECKS (each → pass/fail, observed) / FINDINGS (BLOCKING / SHOULD-FIX / NIT, file:line) / VERDICT: PASS | PASS-WITH-FIXES | BLOCKED / VERIFIER
