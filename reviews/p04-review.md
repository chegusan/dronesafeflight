# Phase 04 Cross-Vendor Review

- **Implementer:** Codex / OpenAI / GPT-6 (`codex exec`) — `preferences.ts` + `.test.ts`, `public/sw.js`, `vite.config.ts` `shellManifest`, `App.tsx` preference restore & offline state, E2E specs
- **Verifier (cross-vendor vs OpenAI):** Hermes / Google / gemini-4-hydrogen
- **Verdict:** **PASS**

## Gates (on `p04` final tree)

- `npm run typecheck` → exit 0
- `npm run lint` → exit 0 (0 errors, 0 warnings)
- `npm run format` → exit 0
- `npm test` → exit 0 (10 files, 42 tests)
- `npm run build` → exit 0 (46 modules + `dist/shell-assets.json`)
- `npm run test:e2e` → exit 0 (25 tests, Chromium 159.0.8154.6)

## Independent verifier checks & fixes applied

1. **Real Service Worker offline reload (`vite preview` on `dist/`):** initial check uncovered `ERR_FAILED` on `<script crossorigin>` / `<link crossorigin>` assets because `cache.match(request)` did not match precached `cache.addAll` entries; patched `public/sw.js` to fall back to `cache.match(url.pathname)` and re-verified `SW_OFFLINE_VERIFIED_OK` (`"Offline — no forecast available"` rendered, `0` weather values, `open-meteo.com` never cached).
2. **Static hygiene (`src/`):** removed `as Location` cast and `react-hooks/exhaustive-deps` warning in `src/App.tsx`; `src/` has 0 forbidden casts, 0 `!`, 0 `any`, 0 `sessionStorage`/`indexedDB`/`document.cookie`, and 0 new npm dependencies.
3. **Bilateral RTM:** `SRS-DAT-005`, `SRS-DAT-006`, `SRS-DAT-007`, `DSF-TC-DAT-001`, `DSF-TC-CACHE-001`, and `AT-010` all updated to `Pass`.
