project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight, branch main)
task: READ-ONLY cross-vendor review of the Phase 02 plan `.hermes/plans/p02/PLAN.md` (rev 1, not yet committed; read it from the working tree) BEFORE any code is written.

user_intent: Owner delegated automatic mode with cross-vendor review of every plan. Plan author: Hermes (Anthropic). Review with the `codex` worker (OpenAI) only. Do NOT use claude_code.

constraints: READ-ONLY — no edits, new files, commits, branches, worktrees, installs, config writes. Do not touch `/home/chegusan/SGTraining/DronSafeFlight-p01-a` (another packet's paused worktree). `cat` if Read is blocked. Report only.

Read first, in order: AGENTS.md ("Safety invariants" and "Cross-vendor verification"), DECISIONS.md (D-002…D-012), SAFETY_RULES.md (whole), AGENT_DECISIONS.md (AD-005, AD-012…AD-015 — the plan's own gap-filling choices; working-tree version), TRACEABILITY_MATRIX.md rows DSF-TC-SAFETY-*, DSF-TC-FRESH-001, DSF-TC-WINDOW-*, DSF-TC-DAY-001, DSF-TC-PROFILE-*, DSF-TC-ASM-*, DSF-TC-FCT-001, `.hermes/plans/p01/PLAN.md` "Contracts" (the Phase 01 types this plan consumes). Then the Phase 02 plan.

Check:
1. Every rule 1–13 matches SAFETY_RULES §3/§4/§5/§6/§7/§9 and DECISIONS exactly: operators, inclusive/exclusive bounds, units (wind thresholds as km/h ÷ 3.6 expressions, visibility in metres), D-006 critical vs evaluated-when-present, D-007 code table, D-004 freshness bands, D-003/D-009 window rules, D-012 grid. Quote both sides for any mismatch.
2. Safety invariants: no path yields Favourable from missing/stale/invalid data or a missing profile; a known Unfavourable is never hidden; no gust at altitude is derived; >10 m never Favourable.
3. AD-012…AD-015: is each a genuine gap in DECISIONS/SAFETY_RULES (not a contradiction of an existing rule)? Is each the conservative choice? Flag any that changes an approved rule — those must go to the owner.
4. Every test bullet is hand-verifiable: walk the boundary values arithmetically (e.g. `20/3.6 - 1e-9`, `35.0001`, `1999.9`, age `30 min + 1 s`, F F C F F windows, sunrise 07:24 case).
5. Values an executor would have to invent (reason ordering ties, dedupe key for window reasons, `rule` strings per check, how `no-profile` combines with other reasons, `info` vs `reasons`).
6. Ponytail / maintainability: unneeded files/abstractions; anything P02-A defines that only P02-B uses; ESLint domain guard compatibility (no clock, `now` passed in).

expected_result: one final message, no files:
VERDICT: APPROVE | APPROVE-WITH-CHANGES | REJECT
BLOCKING: numbered; plan section, evidence (quote both sides), exact replacement text
SHOULD-CHANGE: same shape
AD-REVIEW: AD-012…AD-015 → GAP-OK / CONTRADICTS-RULE (which) / NOT-CONSERVATIVE (why)
NITS:
REVIEWER: harness / vendor / model
