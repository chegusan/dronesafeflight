project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P01-B — Open-Meteo forecast + geocoding adapters (TDD). Base tag `p01-b-base`.
user_intent: Owner (Agus) delegated automatic mode; Phase 01 authorized. Plan `.hermes/plans/p01/PLAN.md` rev 3 APPROVED (reviews/p01-plan-review-{1,2,3}.md). Implement ONLY section "### P01-B — Forecast + geocoding adapters (TDD)" plus its "Contracts" and "Rules the tests pin" 1–7. This Hermes desktop session is the only orchestrator; ignore earlier P01-B launch notes. Commits on branch `p01-b` are authorized. Do NOT push, merge, tag or open a PR.

## Setup
Reuse the existing clean worktree `/home/chegusan/SGTraining/DronSafeFlight-p01b` (branch `p01-b`). Confirm `git status --short` is empty and HEAD = `p01-b-base`; if not, STOP and report. Run `npm ci` there. If the Read tool is blocked by a hook on this path, use `cat`/`sed -n`/`grep` via the shell — that is pre-authorised for every file in the worktree and in /home/chegusan/SGTraining/DronSafeFlight.

## Step 1 — implement (worker: `codex`)
Read first: AGENTS.md (all), `.hermes/plans/p01/PLAN.md` (whole; P01-B, Contracts and Rules 1–7 are binding — shapes, field lists, unit strings, coverage policy, error mapping, fixture epochs and test bullets are exact), DATA_SOURCES.md §3–§6.
Binding rules (self-contained):
- Install ONLY `zod` and `vitest` (both pre-approved). Anything else needed → STOP uncommitted, report package + exact error.
- Add `"type": "module"` to package.json (P01-A review nit) and script `"test": "vitest run"`. Import `describe/it/expect/vi` explicitly; no vitest globals.
- Files exactly as the P01-B list: `src/domain/weather/types.ts`, `src/domain/location/types.ts` (+ `isValidCoordinate`) and its test, `src/adapters/openmeteo/{errors,forecast,geocoding}.ts`, `src/adapters/openmeteo/{forecast,geocoding}.test.ts`, `src/adapters/openmeteo/__fixtures__/{forecast-cork,forecast-dst,forecast-kolkata-grid,geocoding-cork}.json` built exactly as the plan states (epochs given there). Variants are derived in-test with small helpers. No other modules (no ports/, no query layer, no UI change).
- TDD: write each test bullet first and see it fail on an assertion (not an import error) before implementing; mention RED evidence briefly in the report.
- `src/domain/**` stays pure: no fetch/clock/storage/React (the ESLint guard enforces it); `zod` only in adapters.
- Never: `as` casts (except `as const`), non-null `!`, `any`, `eslint-disable`, `@ts-ignore`, skipped tests, weakened assertions.
- No precise personal locations: fixtures use Cork city centre, the DST fixture uses the same coordinates; Kolkata only as a grid example.
- Records: update TRACEABILITY_MATRIX.md for DSF-TC-DATA-001…004 and DSF-TC-LOC-002 (Pass only for tests run green here; DATA-002 display half and LOC-002 component half stay "Not Run — Phase 03"); DSF-TC-READINESS-001 → Pass if P01-A browser evidence + this adapter contract are both done. Evidence files per AGENTS.md "Evidence record format": `TEST_EVIDENCE/<UTC run date>_DSF-TC-DATA-003_1.md`, `…_DSF-TC-DATA-004_1.md`, `…_DSF-TC-DATA-001-002_LOC-002_1.md`; verifier field "pending (claude_code / Anthropic)". STATUS.md: append one handoff row only.
- Gate, each exit 0 judged by exit code: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build`, `npm run test:e2e`.
- Commit: `feat(P01-B): Open-Meteo forecast/geocoding adapters (SRS-WEA-007, SRS-FCT-005, DSF-TC-DATA-001..004)`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
Per AGENTS.md "Cross-vendor verification": read DATA_SOURCES.md, DECISIONS D-002/D-006/D-012 and the plan's Rules 1–7 BEFORE reading the implementation. Then independently write (in a scratch file outside the repo, or as a throwaway test you delete afterwards) at least these checks and run them against the implementation: duplicate epoch (both copies excluded + missing), off-grid +1800 s (`unexpected` + `missing`), `0` vs `null` vs absent vs `"abc"` for `wind_gusts_10m`, `km/h` unit → `units` error, HTTP 400 `{error:true,reason}` → `provider`/400, timeout → `timeout`. Re-run all six gates and record exit codes; `npm ls --depth=0`; grep `src` for `as ` casts (excluding `as const`), `!.`, `any`, `eslint-disable`, `ts-ignore`; `git diff --stat p01-b-base..p01-b` touches only allowed files; `git status --short` clean at the end. The verifier makes no edits.

expected_result: one final message:
COMMIT: <sha on p01-b>
FILES: <git diff --stat p01-b-base..p01-b>
TESTS: count passed/failed; RED evidence summary
GATES: each command → exit code (implementer and verifier runs)
PACKAGES: npm ls --depth=0
IMPLEMENTER: harness / vendor / model
VERIFIER-INDEPENDENT-CHECKS: each → pass/fail with observed value
FINDINGS: numbered, file:line, evidence (BLOCKING / SHOULD-FIX / NIT)
VERDICT: PASS | PASS-WITH-FIXES | BLOCKED
VERIFIER: harness / vendor / model
