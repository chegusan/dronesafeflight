project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: P04 — Preferences (LocalStorage) & App-Shell Offline Behavior (D-011).

Worktree: /home/chegusan/SGTraining/DronSafeFlight-p04, branch `p04`, base tag `p04-base`.
Do NOT push, merge, tag, or open PRs. Work only inside this worktree.

Read first: AGENTS.md, DECISIONS.md (D-011), STATUS.md, and `.hermes/plans/p04/PLAN.md`.

Implement ONLY what `.hermes/plans/p04/PLAN.md` specifies:
1. No new npm dependencies.
2. `src/adapters/persistence/preferences.ts` + `preferences.test.ts`:
   - Key `dsf.preferences.v1`; stores ONLY `lastLocation`, `profileId`, `unit`, `daylight` (D-011).
   - No `as` casts (except `as const`), no `any`, no `!`. Validate all parsed fields safely; catch storage errors.
3. App-shell-only Service Worker:
   - `vite.config.ts` build hook emitting `dist/shell-assets.json` (plus `public/shell-assets.json` fallback `["/","/index.html"]` for dev).
   - `public/sw.js` precaching versioned app shell only (`dsf-shell-v1`), cleaning old caches, NEVER intercepting or caching `open-meteo.com` or any cross-origin request.
   - Register `/sw.js` in `src/main.tsx` safely when `"serviceWorker" in navigator`.
4. `src/ui/copy.ts` + `src/App.tsx`:
   - Add `offlineNoForecast: "Offline — no forecast available"` to `copy` (keep forbidden-word scan passing).
   - Restore preferences on mount (`unit`, `daylight`, `profile`, `lastLocation` auto-load).
   - When `loaded === null` and offline (`navigator.onLine === false` or fetch fails while `!navigator.onLine`), display `copy.offlineNoForecast`.
   - When `loaded !== null` and refresh fails (including offline), retain prior forecast, attribution, retrieval time, and age with `Refresh failed: ...`.
5. `e2e/dashboard.spec.ts`:
   - Add E2E tests for `DSF-TC-DAT-001` (preference persistence across reload, no forecast/history in LocalStorage) and `DSF-TC-CACHE-001` (offline refresh retains prior forecast + provenance; offline reload shows `"Offline — no forecast available"` and no weather values).
   - Do not weaken or remove any existing P03-A / P03-B assertions.
6. Update `TRACEABILITY_MATRIX.md` (`SRS-DAT-005`, `SRS-DAT-006`, `SRS-DAT-007`, `DSF-TC-DAT-001`, `DSF-TC-CACHE-001`, `AT-010`), add `TEST_EVIDENCE/2026-12-06_DSF-TC-DAT-001_1.md` and `TEST_EVIDENCE/2026-12-06_DSF-TC-CACHE-001_1.md`, and append one row to `STATUS.md`.
7. Run `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm run build` (and `npm run test:e2e` if sandbox allows; if `listen EPERM`, record honestly and Hermes will run E2E + commit).
