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
