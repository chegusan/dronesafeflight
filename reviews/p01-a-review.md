# P01-A review (scaffold, lint boundary, browser CORS)

Range: p01-a-base..1db7d61. Implementer: Polly → claude_code / Anthropic / Claude Sonnet 5.5 (first codex run stopped correctly on missing `@types/react*`; owner approved the two packages, AD-012). Cross-vendor reviewer: Polly → codex / OpenAI / GPT-6 — PASS (session 339b86ddc0da485e9793c2fda9edf50b). PR #1.

## Hermes review (Anthropic / Claude Opus 5.5)
- Gates re-run in the worktree on 1db7d61: typecheck 0, lint 0, format 0, build 0, test:e2e 0 (live Open-Meteo from http://127.0.0.1:5173, Chromium 159.0.8154.6: forecast 200, 73 hourly, m/s, current.visibility number; geocoding 200, Cork/Munster/IE).
- Domain guard: `eslint --stdin` probe → exit 1, `no-restricted-globals` (fetch) + `no-restricted-properties` (Date.now).
- `npm ls --depth=0` = plan list + the two approved `@types/*`; no zod/vitest yet (P01-B).
- No casts/`!`/eslint-disable/ts-ignore in `src`/`e2e`. Vite binds 127.0.0.1 only (AGENTS rule 7).
- TECH_STACK one-row note: authorized by the owner's instruction recorded in Polly session 339b86dd ("actualizá TECH_STACK si corresponde").
- Evidence verifier field completed by Hermes (was "pending").
- NIT → P01-B: add `"type": "module"` to package.json (Node warns when loading eslint.config.js).
- Follow-up → Phase 03: "Weather data by Open-Meteo.com" attribution link (CC BY 4.0), per the terms review in the evidence.

VERDICT: PASS. Merged to main (ff).
