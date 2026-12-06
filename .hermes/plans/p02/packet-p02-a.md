project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P02-A — Profiles, limits, slot assessment (TDD). Base tag `p02-a-base`.
user_intent: Owner (Agus) delegated automatic mode; Phase 01 is signed off and Phase 02 authorized (STATUS.md). Plan `.hermes/plans/p02/PLAN.md` rev 4 APPROVED (reviews/p02-plan-review-1.md, reviews/p02-plan-review-summary.md). Implement ONLY "### P02-A — Profiles, limits, slot assessment (TDD)" with "Contracts (binding)" and "Rules the tests pin (P02-A: slot level)" 1–9. This Hermes desktop session is the only orchestrator. Commits on branch `p02-a` are authorized. Do NOT push, merge, tag or open a PR.

## Setup
`git -C /home/chegusan/SGTraining/DronSafeFlight worktree add -b p02-a ../DronSafeFlight-p02a p02-a-base`, then `npm ci` there. Work only there. If the Read tool is blocked by a hook, use `cat`/`sed -n`/`grep` — pre-authorised for this worktree and the main checkout.

## Step 1 — implement (worker: `codex`)
Read first: AGENTS.md (all, esp. "Safety invariants"), DECISIONS.md D-002…D-010, SAFETY_RULES.md (whole), AGENT_DECISIONS.md AD-005, AD-013, AD-014, then the plan.
Binding rules (self-contained):
- No new dependencies. Files exactly as the P02-A list. Do not touch Phase 01 files except importing their types.
- Thresholds are expressions (`20 / 3.6`), never rounded literals; compare canonical values with the exact operators of SAFETY_RULES §3. No rounding anywhere in `src/domain/assessment`.
- Gusts only at 10 m; never compute a gust for 80/120 m. Above 10 m every slot gets the `gust-unknown-at-altitude` Caution.
- `src/domain/**` stays pure (ESLint guard): `now`/`retrievedAt` are parameters.
- Profile facts copied verbatim from DECISIONS D-010 (value text, URL, review date 2026-12-05); `waterResistance: 'None published'`. Facts are never read by `effectiveLimits`.
- Reasons: `code`, `status`, `rule`, `field`, `value`, `limit` exactly per plan rule 9's mapping; order = check order 1→8.
- TDD: each test bullet written first and seen failing on an assertion (not an import error); summarise RED evidence in the report.
- Never: `as` casts (except `as const`), non-null `!`, `any`, `eslint-disable`, `@ts-ignore`, skipped tests, weakened assertions.
- UI-free: no React, no copy strings for users in this packet.
- Records: RTM status for each P02-A test ID (Pass only if run green here; component/E2E halves stay "Not Run — Phase 03"); one evidence file per ★ ID (`TEST_EVIDENCE/<UTC run date>_<ID>_1.md`, AGENTS.md "Evidence record format", verifier "pending (claude_code / Anthropic)"); STATUS.md one handoff row.
- Gate, each exit 0 by exit code: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build`.
- Commit: `feat(P02-A): slot assessment rules and profiles (SR-WIND/GUST/RAIN/TEMP/VIS/STORM/ALT/DATA, D-004..D-008)`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
AGENTS.md "Cross-vendor verification" for Phase 02: BEFORE reading the implementation, read SAFETY_RULES §2–§9, DECISIONS D-002…D-008 and AGENT_DECISIONS AD-005/AD-013/AD-014, and write your own boundary tests from SAFETY_RULES §9 (SR-WIND-002, SR-GUST-002, SR-RAIN-003/004, SR-TEMP-002, SR-VIS-002, SR-ALT-006, SR-STALE-001, SR-PRIORITY-001/002, SR-UNIT-001) in a throwaway file `src/domain/assessment/verifier.test.ts`. Run it against the implementation, record each result, then DELETE the file (confirm `git status --short` clean). Then read the implementation and the implementer's tests; re-run the five gates; grep `src/domain` for casts/`!.`/`any`/`eslint-disable`/`ts-ignore`/`Math.round`/`toFixed`; `git diff --stat p02-a-base..p02-a` only allowed files. Report disagreements; make no edits.

expected_result: one final message:
COMMIT: <sha on p02-a>
FILES: <diff --stat>
TESTS: passed/failed counts; RED evidence summary
GATES: each → exit code (implementer and verifier)
IMPLEMENTER: harness / vendor / model
VERIFIER-BOUNDARY-TESTS: each SR id → pass/fail with observed status
FINDINGS: numbered, file:line, evidence (BLOCKING / SHOULD-FIX / NIT)
VERDICT: PASS | PASS-WITH-FIXES | BLOCKED
VERIFIER: harness / vendor / model
