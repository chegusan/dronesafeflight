project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P03-A-verify — READ-ONLY verification of the P03-A dashboard shell.

Context you need: this is the DroneSafeFlight MVP (frontend-only drone-flight weather decision-support app). AGENTS.md is the binding rulebook (read it first — the "Safety invariants" and "Hard rules" sections). The owner (Agus) delegated phase sign-off to the orchestrator (Hermes/Anthropic), who requires independent cross-vendor verification before merge. The implementer was `codex` (OpenAI/GPT-6); the normal verifier `claude_code` (Anthropic) is unavailable this session, so you, `agy` (Google/Gemini), are the independent verifier. Never dispatch claude_code or claim it ran.

Worktree: /home/chegusan/SGTraining/DronSafeFlight-p03a, branch `p03-a`, HEAD b43efd7, base tag p03-a-base. Do NOT push, open PRs, tag, or merge — this is a verification packet only, despite your default IMPLEMENT workflow. No edits, no new files (a throwaway test file is allowed if you delete it and leave `git status --short` clean).

Read first, in this order, from the worktree: AGENTS.md; .hermes/plans/p03/PLAN.md (rev 2, sections "Behaviour contract" rules 1–4, 9, 10 and "### P03-A" — this is the acceptance contract; the other sections are context); SAFETY_RULES.md Appendix A (the approved copy strings); .hermes/plans/p03/packet-p03-a.md (the implementer's packet). Then `git diff p03-a-base..HEAD`.

Verify:
1. Run the six gates yourself and record each exit code: `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build`, `npm run test:e2e`.
2. Re-check the fix round specifically (the first commit was rejected for a blocking bug): with the forecast for place A on screen, request place B whose forecast route fails → B's name must NOT appear over A's weather; A's source, retrieval time and age stay visible with the failure message. A slow (out-of-order) forecast response for a previous request must be ignored. Confirm these have regression tests (`e2e/dashboard.spec.ts`) and that they fail if you revert the fix in a throwaway way.
3. Rule 1 (location): geolocation stub call count 0 after load, 1 only after the button; denial message; manual search still selects Cork; 3 Cork results distinguishable by region/country.
4. Rule 2/9: all five forecast error modes show their copy.ts message and keep search usable; hostile place name (`<img src=x onerror=alert(1)>`) renders as literal text, no img element created; no forbidden word (safe, approved, cleared, authorised/authorized, legal, waterproof — whole word, case-insensitive) anywhere in the rendered dashboard or in copy.ts/reason copy.
5. Rule 3 (freshness/refresh): attribution link "Weather data by Open-Meteo.com" + retrieval time in the location zone + age + band (Recent/Ageing/Stale capitalized); refresh failure keeps source, retrieval time, age visible.
6. Rule 4 (coverage): remove one hourly slot from a route fixture → "Forecast incomplete" style banner appears; missing slot shows "No data" and is not selectable.
7. Static: `src` greps — no dangerouslySetInnerHTML, localStorage, sessionStorage, indexedDB, document.cookie, casts other than `as const`, non-null `!`, `any`, eslint-disable, ts-ignore. The guidance line "Meteorological guidance only — airspace restrictions not verified" is rendered whenever forecast/assessment content is visible.
8. Diff scope: `git diff --name-only p03-a-base..HEAD` = the P03-A file list (plus TEST_EVIDENCE, RTM, STATUS rows). No domain or adapter changes.
9. STATUS handoff rows for P03-A are append-only (the duplicate row was already cleaned by Hermes).

expected_result: one final message (no files):
GATES: each command → exit code (your run)
VERIFIER-CHECKS: numbered 1–9 → pass/fail with observed evidence (quote text/assertion names)
FINDINGS: BLOCKING / SHOULD-FIX / NIT, each with file:line
VERDICT: PASS | PASS-WITH-FIXES | BLOCKED
VERIFIER: agy / Google / <model you ran>
