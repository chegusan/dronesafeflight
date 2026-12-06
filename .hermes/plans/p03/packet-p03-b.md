project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P03-B — Timeline, hour detail, windows, profiles & limits. Base tag `p03-b-base` (= P03-A merged).
user_intent: Owner (Agus) delegated automatic mode for the MVP; Phase 03 authorized; plan `.hermes/plans/p03/PLAN.md` rev 2 APPROVED. Implement ONLY "### P03-B" with "Behaviour contract" rules 5–9 and AD-018…AD-024. P03-A (shell) is merged and reviewed (`reviews/p03-a-review.md`) — reuse its `copy.ts`, `format.ts`, `e2e/helpers.ts`, styles and patterns. This Hermes desktop session is the only orchestrator. Commits on branch `p03-b` authorized; no push/merge/tag/PR.

## Setup
Worktree `/home/chegusan/SGTraining/DronSafeFlight-p03b` (branch `p03-b`, base tag `p03-b-base`) is already created with `npm ci` installed. Work only there; never touch other worktrees. Note: if `git commit` fails in sandbox due to `.git/worktrees` permissions, leave changes staged/ready and report that Hermes should commit them.

## Step 1 — implement (worker: `codex`)
Read first: AGENTS.md ("Safety invariants" binding for every string), SAFETY_RULES §6 + Appendix A, DECISIONS D-002, D-003, D-008, D-009, D-010, AGENT_DECISIONS AD-013…AD-024, the plan, `reviews/p03-a-review.md` (style/idiom findings to carry forward), and the P03-A code.
Binding rules:
- No new dependencies. Files: the P03-B list (`src/ui/{Timeline,HourDetail,WindowsPanel,ProfilePanel}.tsx`, edits to `src/App.tsx`, `src/ui/copy.ts`, `src/ui/format.ts` + its test, `src/styles.css`, `e2e/dashboard.spec.ts`, `e2e/helpers.ts`). Domain/adapters never changed; if needed, STOP and report.
- The timeline is exactly the `assessForecast` D-012 grid; missing hours "No data", not selectable; earlier hours never shown. Keyboard ←/→/Home/End; each hour button has a status word in its text.
- Above 10 m the gust cell reads "Unknown at <h> m"; the strings "within limits", "safe", "approved", "cleared", "authorised", "authorized", "legal", "waterproof" never appear. 180 m row carries the Appendix A 180 m text; altitude select offers 10/80/120 only.
- Manufacturer facts, product defaults and user limits in three separate sections; facts never feed limits; user limits only via `effectiveLimits`/`validateProfile`; invalid → problems listed + `profile-invalid` reason visible.
- Unit select (km/h default, m/s) changes displayed numbers only; assessment inputs stay canonical m/s.
- Tests exactly as the P03-B bullets, using `mockForecast(page, 'favourable')` for favourable cases (raw fixtures are 0 °C / 0 m visibility) and the stated fixed clocks; DST label test with `forecast-dst.json` + clock 1806149400000. Write each first, see it fail on an assertion; summarise RED.
- Evidence: grayscale screenshot for DSF-TC-UI-004 attached to its evidence file (store PNG under `TEST_EVIDENCE/`).
- Never: casts (except `as const`), `!`, `any`, `eslint-disable`, `@ts-ignore`, `dangerouslySetInnerHTML`, storage APIs, skipped/`only` tests, weakened or removed P03-A assertions.
- Records: RTM statuses, one evidence file per test ID run, STATUS one appended handoff row (never edit earlier rows).
- Gate, each exit 0: typecheck, lint, format, test, build, test:e2e.
- Commit: `feat(P03-B): timeline, hour detail, windows, profiles and limits (SRS-FCT, SRS-WND, SRS-WIN, SRS-DRN, SRS-UI-004)`.

## Step 2 — verify (worker: `opencode / Google / gemini-4-argon`, NOT codex)
Read AGENTS "Safety invariants", plan rules 5–9 and D-003 BEFORE the code. Re-run the six gates. Independently with a throwaway spec (deleted afterwards, tree clean) on mocked routes: favourable variant at 10 m → a favourable window listed; switch to 120 m → no favourable window, pilot-review label, gust "Unknown at 120 m"; no profile → "Select a drone profile" and no window; relaxing limit → problem + `profile-invalid`; DST labels skip 01:00 on 2027-03-28; `innerText` forbidden-word scan; 390 px no horizontal scroll. `git diff p03-b-base..HEAD -- e2e src | grep -E '^-.*(expect|test\()'` shows no removed P03-A assertions. Grep `src` for casts/`!.`/`any`/`eslint-disable`/`ts-ignore`/`dangerouslySetInnerHTML`/storage APIs. No edits.

expected_result: COMMIT / FILES / TESTS (vitest + playwright counts, RED summary) / GATES (both runs) / IMPLEMENTER / VERIFIER-INDEPENDENT-CHECKS / FINDINGS (BLOCKING / SHOULD-FIX / NIT, file:line) / VERDICT / VERIFIER
