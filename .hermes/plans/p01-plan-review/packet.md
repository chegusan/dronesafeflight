project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight, branch main, tag p00-done + 1 commit f3a1816)
task: READ-ONLY cross-vendor review of the Phase 01 plan `.hermes/plans/p01/PLAN.md` BEFORE any code is written.

user_intent: Owner (Agus) delegated automatic mode with cross-vendor review of every plan and phase. The plan was written by Hermes (Anthropic). Review it with the `codex` worker (OpenAI). Do NOT use claude_code for this review.

constraints:
- READ-ONLY: no file edits, no new files, no commits/branches/worktrees, no npm installs, no config writes. Network: you MAY run read-only `curl` GETs against api.open-meteo.com / geocoding-api.open-meteo.com to check provider claims. Use `cat`/`grep` if Read is blocked.
- Report findings only; do not rewrite the plan.

Read first, in order: AGENTS.md, STATUS.md, DECISIONS.md, AGENT_DECISIONS.md (AD-007…AD-010), DATA_SOURCES.md, SAFETY_RULES.md §1–§2, IMPLEMENTATION_PLAN.md "Phase 01 — Weather data integration", TRACEABILITY_MATRIX.md rows DSF-TC-DATA-001…004, DSF-TC-LOC-002, DSF-TC-READINESS-001. Then the plan.

Check:
1. Contract fidelity: every field in DATA_SOURCES §4 and the `current` mapping and the D-006 classification is representable in the plan's types; nothing in the plan contradicts DECISIONS (D-002 gust only at 10 m, D-011 no forecast persistence, D-012 73 inclusive samples) or DATA_SOURCES.
2. Safety: no path where missing/null/malformed/duplicate/off-grid data becomes a number or a fabricated slot; zero stays distinguishable.
3. Testability: every rule 1–5 and every listed test bullet is concrete enough to write a failing test first; flag any undefined value an executor would have to invent (exact error messages, sort/dedupe behaviour, `current` missing, `daily` length, etc.).
4. Provider claims: verify the probed facts with curl (73 epochs, m/s units, `current.visibility`, CORS header with an Origin, geocoding fields, Kolkata :30 grid).
5. Ponytail / maintainability: anything over-built (files, abstractions, deps) or missing that the phase exit gate needs. Check the ESLint domain guard (rule 5) is expressible with core ESLint rules (`no-restricted-imports`, `no-restricted-globals`, `no-restricted-properties`, `no-restricted-syntax`).
6. Packet split and gates: are P01-A / P01-B independently gateable; is `tsc -b --noEmit` valid for the proposed tsconfig layout; is anything in P01-A needed only by P01-B or later.

expected_result: one final message, no files:
VERDICT: APPROVE | APPROVE-WITH-CHANGES | REJECT
BLOCKING: numbered, each with plan section, evidence, minimal concrete change (exact replacement text where possible)
SHOULD-CHANGE: same shape
NITS:
PROVIDER-CHECKS: each probed fact → confirmed / contradicted (with the curl output line)
REVIEWER: harness / vendor / model
