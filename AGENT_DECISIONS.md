# Agent decisions log — pending owner review

Decisions taken by agents in automatic mode under the owner's delegation of 2026-12-05.
They do **not** amend `DECISIONS.md`. The owner reviews each row and marks it Accepted / Rejected; a rejected row is reverted in its own change.

## Owner delegation (2026-12-05, Agus, via Hermes desktop chat)

- MVP scope: Phases 00–03 (local dashboard, live Open-Meteo data, assessment rules).
- Phase exit sign-off delegated to the orchestrating agent (Hermes / Anthropic / Claude Opus 5.5), only after a different-vendor review passes with all gates green. Each phase close is announced on Discord and recorded in `STATUS.md`.
- npm dependencies listed in `TECH_STACK.md` (incl. Playwright browsers) are pre-approved; anything outside that list needs Discord approval first.
- Repository: local git plus private GitHub repo `chegusan/dronesafeflight`.
- `URS.md` (v1.0 Approved) is controlling; `URS.MD` is archived, not deleted.
- Every decision taken in automatic mode is logged here for later review.

## Decisions

| ID | Date | Phase | Decision | Reason | Alternatives rejected | Owner review |
|---|---|---|---|---|---|---|
| AD-001 | 2026-12-05 | 00 | Pin Node.js 26 (`.nvmrc` = `26`, `engines.node` = `>=26 <27`). | Installed v26.13.1 is the current Active LTS line; no extra install. | Node 24 (older LTS, would need install). | Pending |
| AD-002 | 2026-12-05 | 00 | Move `URS.MD` (v0.1 draft) to `archive/URS-v0.1-draft.MD`. | Owner chose `URS.md`; the two names collide on case-insensitive filesystems. | Delete (owner said keep). | Pending |
| AD-003 | 2026-12-05 | 00 | Register the project in `~/.hermes/omnigent-projects.yaml` with `orchestrator: polly`. | Owner's standing workflow: Omnigent + Polly for projects. | Hermes subagents only. | Pending |
| AD-004 | 2026-12-05 | 00 | Owner approval of proposed docs (O-005) is covered by the delegation; agent approves P00-01…P00-07 only after a different-vendor review finds no conflict with `DECISIONS.md`/SRS. | Delegation above. | Waiting for owner (stalls MVP). | Pending |
| AD-005 | 2026-12-05 | 00 | A slot whose data is Stale (> 120 min) but that has a known Unfavourable finding is **Unfavourable**, with the reasons "Forecast stale (retrieved N min ago)" and the adverse reason both shown; no window is produced. A stale slot with no known Unfavourable finding is **Insufficient data (stale)**. | D-004 only bars Favourable and Caution for stale slots; SAFETY_RULES precedence ranks Unfavourable > Insufficient; F-001/F-003 require known adverse conditions to stay visible; AGENTS invariant "a known Unfavourable condition is never hidden by missing data". Most conservative reading, no new rule. | Stale always Insufficient with adverse only as a note (hides the adverse status). | Pending |
| AD-006 | 2026-12-05 | 00 | Do not edit `DECISIONS.md` or `TECH_STACK.md`. Review 1 found DECISIONS v1.4 has no "Revision 1.4" note, and TECH_STACK reads "Version 1.1 — proposed / Status: Approved" (edited by the Codex reconciliation). Recorded as owner action O-008; not an MVP blocker. | AGENTS hard rule 6: approved docs change only on explicit owner instruction. | Agent fixes the labels (outside delegation). | Pending |
| AD-007 | 2026-12-05 | 01 | Request Open-Meteo with `timezone=auto&timeformat=unixtime&wind_speed_unit=ms&forecast_hours=73&forecast_days=4`; coverage grid = `floorHour(retrievedAt) + k h`, k = 0…72. In half-hour/45-min offset zones the provider grid is off by 30/45 min, so coverage is marked incomplete. | Probed 2026-12-05: 73 epochs from the current hour, m/s, IANA tz returned; epochs avoid DST parsing. The off-grid case fails safe (never Favourable); the target user flies in whole-hour zones. | `timezone=GMT` (loses the provider IANA tz for device locations); client km/h conversion (more code, same result). | Pending |
| AD-008 | 2026-12-05 | 01 | Error kind `network` also covers browser CORS failures. | JavaScript cannot tell a CORS rejection from a network failure (both are a `TypeError`); the CORS risk is closed by the recorded browser evidence instead. | A separate `cors` kind (cannot be detected reliably). | Pending |
| AD-009 | 2026-12-05 | 01 | No `ports/` interfaces and no TanStack Query in Phase 01: adapters are plain functions taking `fetch`/`now` as parameters. | One provider, one implementation; ARCHITECTURE §4 says add modules only with corresponding behaviour. | Port interface with one adapter. | Pending |
| AD-010 | 2026-12-05 | 01 | Tailwind, Testing Library and Workbox are not installed until their first consumer (Phase 03/04, Workbox out of MVP). | YAGNI; all are on the pre-approved list. | Install the whole TECH_STACK up front. | Pending |
| AD-011 | 2026-12-05 | 01 | Plan review 1 (Codex) asked for a D-006 criticality map in Phase 01; deferred to Phase 02. Phase 01 keeps every value as a `Reading` (ok / absent / null / malformed), so no information is lost. Also adopted Codex's proposed timestamp policy (duplicates: all copies excluded; off-grid: `unexpected`; descending pair: `unordered`) and lenient `current`/`daily` (absent or structurally invalid → unavailable, not a rejection). | Criticality's first consumer is the assessment (Phase 02); ponytail first-consumer rule. Lenient blocks follow SRS-WEA-002/003 "where available". | Map in Phase 01 with no consumer; reject the whole forecast when sunrise/sunset is missing. | Pending |
| AD-012 | 2026-12-05 | 01 | Add `@types/react` and `@types/react-dom` as devDependencies (not on the pre-approved list). Minimal one-line note added to `TECH_STACK.md` per explicit owner authorization. | TypeScript strict JSX typing for React 19 (`tsc` cannot type `react`/`react-dom` imports without them). | Loosening `strict`/`noImplicitAny` or ambient `declare module` stubs (weakens typing). | Approved by owner (in-session) |
