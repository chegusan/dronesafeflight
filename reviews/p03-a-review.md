# Phase 03 / P03-A Cross-Vendor Review

- **Implementer:** Codex / OpenAI / GPT-6 (`codex-luna`) — initial shell, fix-1, and fix-2 (with test-expectation fix by Hermes / Google / gemini-4-hydrogen)
- **Verifier 1 (initial shell):** `claude_code` / Anthropic (reported BLOCKING stale place/forecast mismatch + SHOULD-FIXes; unavailable afterwards due to quota limit)
- **Verifier 2 (fix-1 & fix-2):** `opencode / Google / gemini-4-argon`
- **Commit verified:** `9379816` (`p03-a` branch)
- **Verdict:** **PASS**

## Gates (independent run by `opencode / Google / gemini-4-argon` on `9379816`)

- `npm run typecheck` → exit 0
- `npm run lint` → exit 0
- `npm run format` → exit 0
- `npm test` → exit 0 (9 files, 39 tests)
- `npm run build` → exit 0 (41 modules)
- `npm run test:e2e` → exit 0 (20 tests, Chromium 159.0.8154.6)

## Findings resolution

1. **Cross-place failure retention (`src/App.tsx`, `e2e/dashboard.spec.ts`):** Resolved — when a new place fetch fails, the prior loaded place, forecast, attribution, retrieval time, and age stay visible alongside the error message.
2. **Incomplete-coverage banner (`src/App.tsx`, `e2e/dashboard.spec.ts`):** Resolved — uses `assessment?.coverage.complete === false` and `assessment.coverage.missing.length`, covered by E2E test.
3. **Out-of-order response guard (`e2e/dashboard.spec.ts`):** Resolved — E2E regression test confirms slow earlier forecast does not overwrite newer selection.
4. **Refresh provenance assertions (`e2e/dashboard.spec.ts`):** Resolved — both refresh-failure tests assert attribution link, retrieval timestamp, and age remain visible.
5. **Forbidden-word scan (`src/ui/format.test.ts`):** Resolved — `statusLabel` values included.
