project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P03-A — Shell: copy, format, location, fetch, states, refresh, attribution. Base tag `p03-a-base`.
user_intent: Owner (Agus) delegated automatic mode for the MVP (Phases 00–03); Phase 02 is signed off, Phase 03 authorized. Plan `.hermes/plans/p03/PLAN.md` rev 2 APPROVED (reviews/p03-plan-review-{1,2}.md). Implement ONLY "### P03-A" with "Behaviour contract" rules 1–4, 9, 10 and the AD-018…AD-023 choices. This Hermes desktop session is the only orchestrator. Commits on branch `p03-a` authorized; no push/merge/tag/PR.

## Setup
`git -C /home/chegusan/SGTraining/DronSafeFlight worktree add -b p03-a ../DronSafeFlight-p03a p03-a-base`, `npm ci`. Work only there; never touch `../DronSafeFlight-p02` or other worktrees. `cat`/`sed -n`/`grep` if Read is blocked (pre-authorised).

## Step 1 — implement (worker: `codex`)
Read first: AGENTS.md (all; "Safety invariants" are binding for every UI string), SAFETY_RULES Appendix A, DECISIONS D-002/D-003/D-010/D-011, AGENT_DECISIONS AD-018…AD-024, the plan, and the code it consumes (`src/adapters/openmeteo/*.ts`, `src/domain/**`).
Binding rules:
- No new dependencies (no Tailwind, jsdom, Testing Library, fonts, icons). Plain CSS (`src/styles.css`), system font stack, palette from AD-023.
- Files: exactly the P03-A list. The app wiring stays in `src/App.tsx` (useState; a 60 s interval only updates `now`). Domain and adapters are imported, never changed; if one needs a change, STOP and report.
- All user-facing strings live in `src/ui/copy.ts`; Appendix A strings verbatim; the guidance line "Meteorological guidance only — airspace restrictions not verified" is shown whenever any forecast/assessment content is on screen. No string contains safe / approved / cleared / authorised / authorized / legal / waterproof (whole word, any case) — the unit test enforces it.
- Untrusted text as React text only; no `dangerouslySetInnerHTML`.
- Geolocation only on the button press; nothing stored beyond React state (no LocalStorage/IndexedDB/cookies).
- Accessibility basics: labelled inputs, buttons are `<button>`, visible focus, `aria-live="polite"` region for loading/error messages, status never colour-only.
- Tests exactly as the P03-A bullets (Vitest `src/ui/format.test.ts`; Playwright `e2e/dashboard.spec.ts` + `e2e/helpers.ts` with `page.route` fixtures, `page.clock.setFixedTime`, `addInitScript` geolocation stub; no live API in these tests). Keep `e2e/cors.spec.ts` unchanged. Write each test first and see it fail on an assertion; summarise RED.
- Never: `as` casts (except `as const`), non-null `!`, `any`, `eslint-disable`, `@ts-ignore`, skipped/`only` tests, weakened assertions.
- Records: RTM status for the P03-A test IDs (Pass only if run green here; manual/device halves stay Not Run with reason), one evidence file per test ID run, STATUS one handoff row.
- Gate, each exit 0: typecheck, lint, format, test, build, test:e2e.
- Commit: `feat(P03-A): dashboard shell — location, forecast states, refresh, attribution (SRS-LOC, SRS-WEA, SRS-UI-005)`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
Read AGENTS "Safety invariants", the plan rules 1–4, 9, 10 BEFORE the code. Re-run the six gates. Independently: start `npm run dev` (127.0.0.1 only) and drive it with a throwaway Playwright script outside the repo or a throwaway spec you delete afterwards: mocked forecast route returning HTTP 500 → error text visible and search usable; refresh failure keeps retrieval time + age + source visible; hostile place name renders literally; no geolocation call on load; `document.body.innerText` contains no forbidden word. Grep `src` for `dangerouslySetInnerHTML`, `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, casts/`!.`/`any`/`eslint-disable`/`ts-ignore`. `git diff --stat p03-a-base..p03-a` only allowed files; tree clean at the end. No edits.

expected_result: COMMIT / FILES / TESTS (vitest + playwright counts, RED summary) / GATES (both runs) / IMPLEMENTER / VERIFIER-INDEPENDENT-CHECKS / FINDINGS (BLOCKING / SHOULD-FIX / NIT, file:line) / VERDICT / VERIFIER
