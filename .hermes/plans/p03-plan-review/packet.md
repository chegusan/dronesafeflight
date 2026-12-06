project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight, branch main)
task: READ-ONLY cross-vendor review of the Phase 03 plan `.hermes/plans/p03/PLAN.md` (rev 1, uncommitted — read from the working tree) BEFORE any code is written.

user_intent: Owner delegated automatic mode with cross-vendor review of every plan. Author Hermes (Anthropic); review with the `codex` worker (OpenAI) only. Phase 03 is the last MVP phase.

constraints: READ-ONLY — no edits, files, commits, branches, worktrees, installs, config writes. Do not touch `../DronSafeFlight-p02b` (a running packet) or `../DronSafeFlight-p02`. `cat` if Read is blocked. Report only.

Read first: AGENTS.md ("Safety invariants"), SRS.md sections LOC, WEA, FCT, WND, DRN, ASM, WIN, UI, DAT; DECISIONS D-002, D-003, D-008, D-010, D-011; SAFETY_RULES §6, §8 and Appendix A; AGENT_DECISIONS AD-018…AD-023 (working tree); TRACEABILITY_MATRIX rows named in the plan; IMPLEMENTATION_PLAN "Phase 03 — Frontend dashboard"; the code it consumes: `src/adapters/openmeteo/*.ts`, `src/domain/**/types.ts`, `src/domain/assessment/assess.ts`, `src/domain/drone/profiles.ts`, `e2e/cors.spec.ts`, `playwright.config.ts`, `package.json`. Then the plan.

Check:
1. Every SRS MUST in the listed sections that belongs to the dashboard is covered by a behaviour rule and a test, or explicitly deferred with a reason; flag gaps.
2. Safety invariants in UI terms: unknown altitude gust never shown as within limits; missing values never 0; guidance line with every assessment; no forbidden words; status never colour-only; profile facts never used as limits; no location retained beyond the session.
3. Feasibility with installed packages only (Playwright 1.65 `page.clock`, `page.route`, geolocation permission handling; Vitest node env; no jsdom). Flag any test that cannot run as written, e.g. the DST label claim, the geolocation-denied setup, the fixed clock vs `assessForecast` grid, the WINDOW-002 fixture variant with ≥2 favourable daylight hours (check the Cork fixture values: gusts, daylight hours at the fixed clock).
4. AD-018…AD-023: genuine gaps/choices, not contradictions of approved rules (TECH_STACK lists Tailwind and Testing Library — is not using them a contradiction or an allowed omission?).
5. Ponytail/maintainability: file count, state handling, anything over-built; packet split P03-A/P03-B independently gateable.

expected_result: one final message, no files:
VERDICT: APPROVE | APPROVE-WITH-CHANGES | REJECT
BLOCKING: numbered; plan section, evidence, exact replacement text
SHOULD-CHANGE:
AD-REVIEW: AD-018…AD-023 → OK / CONTRADICTS (which) / NOT-CONSERVATIVE
NITS:
REVIEWER: harness / vendor / model
