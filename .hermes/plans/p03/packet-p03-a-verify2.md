project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P03-A-verify2 — READ-ONLY verification of the P03-A dashboard shell.

Context: DroneSafeFlight MVP (frontend-only drone-flight weather decision-support app). AGENTS.md is the binding rulebook — read it first ("Safety invariants" and "Hard rules"). The owner (Agus) delegated phase sign-off to the orchestrator (Hermes/Anthropic), who requires independent cross-vendor verification before merge. Implementer: `codex` (OpenAI/GPT-6). The normal verifier `claude_code` (Anthropic) is OUT OF ROSTER this session — do NOT dispatch claude_code for anything, and do not claim it ran. You are the independent verifier, running on Google/Gemini via OpenCode — a different vendor from the implementer.

Worktree: /home/chegusan/SGTraining/DronSafeFlight-p03a, branch `p03-a`, HEAD b43efd7, base tag p03-a-base. Verification only: no edits, no commits, no push, no PR, no tag, no merge (ignore your default IMPLEMENT workflow; this is a REVIEW task). A throwaway test file is allowed if you delete it and leave `git status --short` clean.

Read first, in this order, from the worktree (use `cat` if a Read tool is blocked): AGENTS.md; `.hermes/plans/p03/PLAN.md` rev 2 — sections "Behaviour contract" rules 1–4, 9, 10 and "### P03-A" are the acceptance contract (other sections are context); `SAFETY_RULES.md` Appendix A (approved copy strings); `.hermes/plans/p03/packet-p03-a.md` (implementer packet). Then `git diff p03-a-base..HEAD`.

Verify and report:
1. Run the six gates yourself, record each exit code: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build`, `npm run test:e2e`.
2. The fix round specifically (the earlier commit was rejected for a blocking bug): with place A's forecast on screen, request place B whose forecast route fails → B's name must NOT appear over A's weather; A's source, retrieval time and age stay visible with the failure message. A slow/out-of-order forecast response for a previous request must be ignored. Confirm regression tests exist (`e2e/dashboard.spec.ts`) — name them.
3. Rule 1: geolocation stub call count 0 after load, 1 only after pressing the button; denial message; manual search still selects Cork; 3 Cork results distinguishable by region/country.
4. Rules 2/9: all five forecast error modes show their `copy.ts` message and keep search usable; hostile place name `<img src=x onerror=alert(1)>` renders as literal text (no img element); no forbidden word (safe, approved, cleared, authorised/authorized, legal, waterproof — whole word, case-insensitive) in the rendered dashboard or in any exported copy string.
5. Rule 3: "Weather data by Open-Meteo.com" attribution link + retrieval time in the location's zone + age + band (Recent/Ageing/Stale); refresh failure keeps source, retrieval time and age visible.
6. Rule 4: remove one hourly slot from a route fixture → incomplete-coverage banner; missing slot shows "No data", not selectable.
7. Static: `src` has no dangerouslySetInnerHTML, localStorage, sessionStorage, indexedDB, document.cookie, `as` casts other than `as const`, non-null `!`, `any`, eslint-disable, ts-ignore. The guidance line "Meteorological guidance only — airspace restrictions not verified" is rendered whenever forecast/assessment content is visible.
8. Diff scope: `git diff --name-only p03-a-base..HEAD` = the P03-A file list (plus TEST_EVIDENCE, RTM, STATUS rows). No domain or adapter changes.
9. STATUS handoff rows for P03-A are append-only (Hermes already removed one duplicated row).

expected_result: one final message (no files):
GATES: each command → exit code (your run)
VERIFIER-CHECKS: numbered 1–9 → pass/fail with observed evidence (quote text / test names)
FINDINGS: BLOCKING / SHOULD-FIX / NIT, each with file:line
VERDICT: PASS | PASS-WITH-FIXES | BLOCKED
VERIFIER: opencode / Google / gemini-4-argon
