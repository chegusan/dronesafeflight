project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P01-A — scaffold, domain lint boundary, browser CORS evidence. Base tag `p01-a-base`.
user_intent: Owner (Agus) delegated automatic mode for the MVP; Phase 01 is authorized (STATUS.md). The plan `.hermes/plans/p01/PLAN.md` passed cross-vendor plan review (reviews/p01-plan-review-*.md). Implement ONLY section "### P01-A — Scaffold, lint boundary, browser CORS evidence" of that plan. Commits on branch `p01-a` are authorized. Do NOT push, merge or tag.

## Setup
`git -C /home/chegusan/SGTraining/DronSafeFlight worktree add -b p01-a ../DronSafeFlight-p01-a p01-a-base` and work only there. Use `cat` if the Read tool is blocked. Node 26 (`.nvmrc`), npm.

## Step 1 — implement (worker: `codex`)
Read first: AGENTS.md (all), STATUS.md, `.hermes/plans/p01/PLAN.md` (whole file; P01-A section is binding, rule 8 defines the lint guard).
Binding rules (repeated from AGENTS.md / plan so this packet is self-contained):
- Install ONLY: react, react-dom, vite, @vitejs/plugin-react, typescript, eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, globals, prettier, @playwright/test, then `npx playwright install chromium`. NOT zod, vitest, tailwind, testing-library, workbox, @types/*. If anything else is required to pass the gate: STOP, uncommitted, and report the package and the exact error.
- Files: exactly the P01-A file list of the plan. No extra directories, no example components, no CSS frameworks, no README changes.
- Dev server binds 127.0.0.1 only, port 5173, strictPort (AGENTS rule 7: never a public interface).
- UI text: never "safe", "approved", "cleared", "authorised", "legal", "waterproof" about a flight. The App shows "Meteorological guidance only — airspace restrictions not verified".
- No secrets, no precise personal locations: Cork city centre 51.8985, -8.4756 only.
- Evidence: `TEST_EVIDENCE/<UTC run date YYYY-MM-DD>_DSF-TC-READINESS-001_1.md` in the AGENTS.md "Evidence record format" (all fields). Implementer = codex / OpenAI / <model>. Verifier = "pending (claude_code / Anthropic)". Include: Playwright + Chromium versions, origin, UTC time, both request URLs, assertions observed, the quoted `eslint --stdin` guard output and its exit code, and the Open-Meteo terms/licence review (read https://open-meteo.com/en/terms and https://open-meteo.com/en/license; quote the attribution requirement and usage limits). Result: Pass only if the e2e test passed in this run; else Fail and keep the output.
- `TRACEABILITY_MATRIX.md`: DSF-TC-READINESS-001 status → "Partial — browser CORS + terms evidence (P01-A); adapter contract pending P01-B" (it is not fully Pass until P01-B). `STATUS.md`: append one handoff-log row only.
- Gate, each must exit 0, judged by exit code: `npm run typecheck`, `npm run lint`, `npm run format`, `npm run build`, `npm run test:e2e`. Never weaken a rule, add `eslint-disable`, `// @ts-ignore`, `as any`, or skip a test to pass.
- Commit once: `chore(P01-A): scaffold Vite+React+TS, domain lint boundary, browser CORS check (DSF-TC-READINESS-001)`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
Read AGENTS.md, the plan's P01-A section and rule 8 BEFORE the diff. Then in the worktree: re-run the five gate commands yourself and record exit codes; re-run the `eslint --stdin` guard check and confirm non-zero with both rule names; also check `printf 'import React from "react";\n' | npx eslint --stdin --stdin-filename src/domain/probe.ts` fails; `git diff --stat p01-a-base..p01-a` lists only plan files + package-lock + evidence + RTM + STATUS; `grep -rnE "eslint-disable|ts-ignore|as any" src e2e` is empty; `npm ls --depth=0` lists only the allowed packages; vite config binds 127.0.0.1. The verifier makes no edits; findings go in the report.

expected_result: one final message:
COMMIT: <sha on p01-a>
FILES: <git diff --stat p01-a-base..p01-a>
GATES: each command → exit code (implementer run and verifier run)
CORS: browser + version, result
PACKAGES: npm ls --depth=0
IMPLEMENTER: harness / vendor / model
FINDINGS: numbered, file:line, evidence (BLOCKING / SHOULD-FIX / NIT)
VERDICT: PASS | PASS-WITH-FIXES | BLOCKED
VERIFIER: harness / vendor / model
