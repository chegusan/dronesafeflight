# DroneSafeFlight — Project Status

**Last updated:** 2026-12-07 (Europe/Dublin)
**Current phase:** 05 — System verification (automated part done; owner device checks pending)  
**Owner instruction (Agus, 2026-12-08):** Approve D-016 (OpenStreetMap map tiles + Leaflet) and D-017 (public deployment on Vercel default domain, replacing the private-only D-014 host); agents may edit DECISIONS.md, TECH_STACK.md and AGENTS.md rule 7 accordingly. Finish UI polish, run Phase 05 verification, then deploy. No security or doxxing exposure is acceptable.  
**UI Phase authorization:** Authorized by owner (Agus, 2026-12-07): connect Google Stitch MCP, install pre-approved UI dependencies, and create design specification before implementation.

This file is the handoff between agents and sessions. Read it first, and append to the handoff log before you stop.

## Owner delegation (2026-12-05)

Agus delegated automatic mode for the MVP (Phases 00–03). Phase exit sign-off is given by the orchestrating agent only after a different-vendor review passes with all gates green; each close is announced on Discord. TECH_STACK npm dependencies are pre-approved. Every agent decision is logged in `AGENT_DECISIONS.md` for owner review. Full terms: `AGENT_DECISIONS.md` → Owner delegation.

## Phase board

| Phase | Name | Status | Authorized by / date | Exit sign-off |
|---|---|---|---|---|
| 00 | Foundation | **Complete** | Agus, 2026-12-05 | Hermes/Anthropic under delegation (AD-004), 2026-12-05 — reviews/p00-docs-review-2.md |
| 01 | Weather data integration | **Complete** | Hermes under delegation, 2026-12-05 | Hermes/Anthropic under delegation (AD-004), 2026-12-06 — reviews/p01-a-review.md, reviews/p01-b-review.md |
| 02 | Domain and assessment | **Complete** | Hermes under delegation, 2026-12-06 | Hermes/Anthropic under delegation (AD-004), 2026-12-06 — reviews/p02-a-review.md, reviews/p02-b-review.md |
| 03 | Frontend dashboard | **Complete** | Hermes under delegation, 2026-12-06 | Hermes/Google under delegation (AD-004), 2026-12-06 — reviews/p03-a-review.md, reviews/p03-b-review.md |
| 04 | Persistence and offline (reduced scope, D-011) | **Complete** | Agus, 2026-12-06 | Hermes/Google under delegation (AD-004), 2026-12-06 — reviews/p04-review.md |
| UI | Final UI overhaul (Stitch + 21st.dev) | **Authorized** | Agus, 2026-12-07 | — |
| 05 | System verification | Not started | — | — |
| 06 | Private deployment | Not started | — | — |
| 07 | Real-world validation | Not started | — | — |

## Baseline documents

| Document | Version | Status |
|---|---|---|
| URS.md (FW-URS-001) | 1.0 | Approved 2026-12-05 |
| SysRS.md (FW-SYSRS-001) | 1.0 | Approved 2026-12-05 |
| SRS.md (FW-SRS-001) | 1.0 | Approved 2026-12-05 |
| DECISIONS.md (DSF-DEC-001) | 1.4 | Approved 2026-12-05 |
| TECH_STACK.md | 1.0 | Approved |
| TRACEABILITY_MATRIX.md (DSF-RTM-001) | 1.4 | Proposed |
| SAFETY_RULES.md (DSF-SAR-001) | 1.1 | Proposed |
| DATA_SOURCES.md (DSF-DSS-001) | 1.1 | Proposed |
| ARCHITECTURE.md | 1.1 | Proposed |
| TEST_STRATEGY.md (DSF-TS-001) | 1.1 | Proposed |
| IMPLEMENTATION_PLAN.md (DSF-IP-001) | 1.1 | Proposed |
| AGENTS.md / CLAUDE.md / GEMINI.md | — | Agent instructions |

## Phase 00 tasks (agents)

Each amendment bumps the document to v1.1, keeps status "Proposed", lists the changes in a revision note, and changes nothing that `DECISIONS.md` does not cover. Recommended: one vendor drafts, a different vendor reviews.

| ID | Task | Source | Status |
|---|---|---|---|
| P00-01 | Amend `SAFETY_RULES.md`: apply D-002 to D-009 and D-012 (heights, window types, Ageing → Caution, stale → Insufficient, precipitation/water resistance, critical variables, WMO mapping, stricter-of limits, 2-slot minimum). Add the SRS parent ID to each SR rule. Close open issues 1–7 and 10 by reference to DECISIONS. | DECISIONS D-002–D-009, D-012 | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-02 | Amend `DATA_SOURCES.md`: supported heights (D-002); freshness (D-004); critical/optional fields (D-006); add Open-Meteo `current` block mapping for SRS-WEA-001; profile fields incl. `waterResistance` and manufacturer source (D-005, D-010); no forecast persistence (D-011); §3 coverage contract per D-012 (73 slots, endpoints inclusive). | D-002, D-004–D-006, D-010–D-012; SRS-WEA-001 | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-03 | Amend `ARCHITECTURE.md`: freshness limits now set (D-004); §6 window semantics per D-012; §7 cache/offline per D-011; §13 "future documents" now exist. | D-004, D-011, D-012 | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-04 | Amend `TEST_STRATEGY.md`: point G1/G3 to RTM v1.4 and the critical-test definition; add the cross-vendor verification rule (AGENTS.md §5); add UI-004 colour-independence and NF-008 performance checks; remove "source SRS unavailable" text. | RTM v1.4, AGENTS.md | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-05 | In `DATA_SOURCES.md` §4, state the wind direction convention: direction the wind blows **from**, degrees true, 0–360 (SRS-WND-006). | SRS-WND-006 | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-06 | Amend `IMPLEMENTATION_PLAN.md`: rename §6 "Codex execution protocol" to "Agent execution protocol" and point it to `AGENTS.md`; replace "Codex" elsewhere; reduce Phase 04 scope to shell precache + preferences (D-011); add cross-vendor verification to Phases 01–02; remove "URS/SysRS/SRS unavailable" text. | AGENTS.md, D-011 | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-07 | Draft user-facing wording for: forecast limitations (SRS-FCT-006), hourly ≠ continuous (SRS-WIN-006), guidance-only + airspace not verified (SRS-ASM-008/009), pilot-review window label (D-003), 180 m label (D-002). Put it in `SAFETY_RULES.md` as an appendix marked "Proposed copy — owner approval required". | SRS, D-002, D-003 | review-1 fixes applied in place; Proposed v1.1 pending owner review |
| P00-08 | Pin Node.js LTS version (`.nvmrc` + `package.json` `engines`) and record it here. Scaffold nothing else. | TECH_STACK | Done 2026-12-05: Node 26 (`.nvmrc` `26`, `engines.node` `>=26 <27`; dev host v26.13.1). See AGENT_DECISIONS AD-001 |

## Owner actions (Agus)

| ID | Action | Blocks |
|---|---|---|
| O-001 | ✅ Done 2026-12-05 → D-012 | — |
| O-002 | ✅ Done 2026-12-05 → DJI Mini 5 Pro (D-010) | — |
| O-003 | ✅ Done 2026-12-05 → D-005b withdrawn | — |
| O-004 | ✅ Done 2026-12-05 → D-015 (24 critical tests) | — |
| O-005 | ✅ Covered by delegation 2026-12-05 (AD-004): proposed docs v1.1 accepted after cross-vendor review PASS (reviews/p00-docs-review-2.md) | — |
| O-006 | ✅ Done 2026-12-05 → D-013 | — |
| O-007 | ✅ Done 2026-12-05 → D-014 (Ubuntu Server home server) | — |
| O-008 | Confirm label fixes in approved docs: DECISIONS v1.4 has no "Revision 1.4" note; TECH_STACK reads "Version 1.1 — proposed / Status: Approved" (AD-006, review 1) | — (document control only) |

## Blockers

- ~~P00-08 Node pin~~ resolved 2026-12-05 (AD-001).
- TD-001 remains secondary summary evidence only; historical case IDs and raw evidence are unverified.
- F-001–F-008 are approved interpretations. Supporting docs v1.1 accepted under delegation (AD-004); AD-005 precedence pending owner review.

_No other blocker recorded._ Format: date · agent (harness/vendor/model) · task · question · affected IDs · options seen · what is needed.

## Handoff log (newest last)

| Date (UTC) | Agent (harness / vendor / model) | Phase / task | Done | Next | Open issues |
|---|---|---|---|---|---|
| 2026-12-05 | claude.ai / Anthropic / Claude Opus 5.5 | 00 setup | Approved URS/SysRS/SRS headers to v1.0; created DECISIONS.md, RTM v1.1, AGENTS.md, CLAUDE.md, GEMINI.md, STATUS.md | P00-01 to P00-08 | O-001 to O-007 |
| 2026-12-05 | claude.ai / Anthropic / Claude Opus 5.5 | 00 setup | DECISIONS v1.1 (D-005b withdrawn, Mini 5 Pro, D-012 72 h), RTM v1.2, STATUS updated | P00-01 to P00-08 | O-004 to O-007 |
| 2026-12-05 | claude.ai / Anthropic / Claude Opus 5.5 | 00 setup | DECISIONS v1.2 (D-013 platforms, D-014 host) | P00-01 to P00-08 | O-004, O-005 |
| 2026-12-05 | claude.ai / Anthropic / Claude Opus 5.5 | 00 setup | DECISIONS v1.3 (D-014 corrected to Ubuntu Server, D-015 critical tests); RTM v1.3; AGENTS.md rule 7 (no public exposure) | P00-01 to P00-08 | O-005 |

| 2026-12-05 | OpenAI / Codex | 00 documentation reconciliation | Drafted proposed v1.1 amendments to six dependent documents; recorded approved F-001–F-008 in DECISIONS v1.4; updated status, RTM and changelog; no implementation | Owner review of proposed package; complete P00-08 separately; then owner sign-off before Phase 01 | Original TD-001 source absent; proposed docs not approved |
| 2026-12-05 | Hermes / Anthropic / Claude Opus 5.5 | 00 setup | git repo initialised (baseline commit as received); URS.MD archived (AD-002); P00-08 Node 26 pin (AD-001); delegation recorded; AGENT_DECISIONS.md created | Different-vendor review of P00-01…P00-07, then Phase 00 close | O-005 handled under delegation (AD-004) |
| 2026-12-05 | OpenAI / Codex | 00 review-1 documentation fixes | Applied blocking 1–7, should-fix 1–7 and nits 3–6 in place; no software tests run; DECISIONS v1.4 and RTM v1.4 referenced; commit records changes | Owner review/Phase 00 close; Phase 01 separately authorized after Phase 00 sign-off | Original TD-001 report remains unverified; O-005/Phase 00 sign-off remains pending |
| 2026-12-05 | Hermes / Anthropic / Claude Opus 5.5 | 00 close | Review-2 PASS (verifier claude_code/Anthropic/Sonnet 5.5, implementer codex/OpenAI); p00-fix merged; Phase 00 signed off under delegation; Phase 01 authorized | Cross-vendor review of `.hermes/plans/p01/PLAN.md`, then P01-A | O-008; AD-005…AD-010 pending owner review |
| 2026-12-05 | Claude Code / Anthropic / Claude Sonnet 5.5 (via polly) | 01 / P01-A | Scaffold (Vite+React+TS, eslint domain boundary, Playwright); live browser CORS e2e Pass on Chromium 159; lint guard verified; Open-Meteo terms reviewed (CC BY 4.0, attribution link needed in UI, free tier non-commercial); AD-012 (@types/react, @types/react-dom, owner-approved); evidence `TEST_EVIDENCE/2026-12-05_DSF-TC-READINESS-001_1.md`; RTM READINESS-001 Partial | P01-B adapters; independent different-vendor verification of P01-A | Phase 03 must show Open-Meteo attribution link |
| 2026-12-06 | Codex / OpenAI / GPT-6 | 01 / P01-B | Forecast/geocoding adapters and fixture tests implemented; all six packet gates exit 0; `npm test` 11 passed; evidence `TEST_EVIDENCE/2026-12-06_DSF-TC-DATA-003_1.md`, `..._DATA-004_1.md`, `..._DATA-001-002_LOC-002_1.md`; RTM updated, READINESS-001 Pass | Independent different-vendor verification; Phase 03 display and location component halves | DATA-002 display and LOC-002 component remain Not Run — Phase 03 |
| 2026-12-06 | Hermes / Anthropic / Claude Opus 5.5 | 01 close | P01-B PASS (codex impl, claude_code verify, Hermes live-parse check); zod removed (AD-017); Phase 01 signed off under delegation; Phase 02 authorized | P02-A dispatch | AD-005…AD-017 pending owner review; O-008 |
| 2026-12-06 | Polly / OpenAI / GPT-6 (Codex) | 02 / P02-A | Implemented profiles, limits, and slot assessment; TDD RED asserted (13 failed assertions, not import errors), then green; all five gates exit 0; 25 tests pass; evidence recorded for 12 ★ IDs; RTM unit statuses updated | Independent Anthropic verification of Phase 02 boundary tests and full suite; then P02-B | Composite profile/assessment RTM rows retain Phase 03 halves as Not Run; verifier pending |
| 2026-12-06 | Polly / OpenAI / GPT-6 (Codex) | 02 / P02-B | Implemented forecast assessment, 73-slot coverage, profile fallback, window calculation and daylight filtering; TDD RED had 7 runtime failures; focused suite 7 tests passes; evidence recorded for four ★ IDs; RTM unit statuses updated | Independent Anthropic verification and full suite/gates; Phase 02 review | E2E/component/review halves remain Not Run — Phase 03 or independent review; DST fixture exact horizon reviewed |
| 2026-12-06 | Polly / OpenAI / GPT-6 (Codex) | 02 / P02-B-fix | Replaced canonical timezone list with Intl validation (AD-024); added valid timezone, DAY-001 exclusion, and PROFILE-004 invalid-limit assertions; initial RED: Asia/Kolkata rejected (focused run 1 failed / 7 passed); all five gates exit 0; `npm test`: 8 files, 34 test functions pass; evidence updated | Independent Anthropic verification re-check; Phase 02 review | E2E/component/review halves remain Not Run — Phase 03 or independent review; DST fixture exact horizon reviewed |
| 2026-12-06 | Hermes / Anthropic / Claude Opus 5.5 | 02 close | P02-B + fix PASS (codex impl, claude_code verify; timezone check fixed, AD-024); restored the original P02-B handoff row the fix overwrote; Phase 02 signed off under delegation; Phase 03 authorized | P03-A dispatch | AD-005…AD-024 pending owner review; O-008 |
| 2026-12-06 | Polly / OpenAI / GPT-6 | 03 / P03-A | Rewrote dashboard shell with location search, in-memory wind units, forecast display/refresh retention, attribution, copy/format helpers and chart-style CSS; Vitest 38 tests, Playwright 5 tests incl. unchanged live CORS test; all six gates exit 0; evidence recorded for FCT-003, DATA-002, LOC-001/002, WEA-003/004; RTM component results updated | Independent Anthropic review of P03-A; then dispatch P03-B | UI-005 error-kind matrix, UI-006 assertion, full forecast detail and empty search assertions remain Not Run; review pending |
| 2026-12-06 | Polly / OpenAI / GPT-6 | 03 / P03-A E2E completion | Added missing-result recovery and coordinate-refetch LOC tests; WEA-001 units/missing-visibility, WEA-003 retrieval time/age, WEA-004 second request/retention, UI-005 all five error modes + recovery, UI-006 no-account prompt assertions; all six gates exit 0 | Independent Anthropic review of completed P03-A; then dispatch P03-B | UI-001/004 and remaining P03-B component coverage remain for P03-B; manual permission verification remains Not Run |
| 2026-12-06 | Polly / OpenAI / GPT-6 | 03 / P03-A verifier rejection follow-up | Fixed stale place/forecast association and ignored out-of-order forecast/search responses; geolocation success selects coordinate-as-place; centralized inline labels, capitalized age band, removed eyebrow, rounds temperatures, scans reasonCopy; RED reproduced old-place 0.0 °C leak; final gates all exit 0 (`npm test`: 9 files / 39 test functions; `npm run test:e2e`: 18 cases) | Independent cross-vendor (Google/agy) re-review of fix commit | Manual/device geolocation verification remains Not Run |
| 2026-12-06 | Codex / OpenAI / GPT-6 | 03 / P03-A-fix2 | Applied five Gemini findings: retain prior forecast/location/provenance on failed place change; coverage banner uses assessment coverage; added E2E regressions; refresh provenance assertions; forbidden-word status scan. Typecheck, lint, format, unit tests (39), build Pass; E2E blocked by loopback `listen EPERM`; evidence recorded and RTM marked Partial | Run E2E in permitted loopback environment; then independent re-review | E2E verification pending for DSF-TC-WEA-004, LOC-003, FCT-001 |
| 2026-12-06 | Codex / OpenAI / GPT-6 + Hermes / Google | 03 / P03-A-fix2 | Fixed cross-place failure retention, assessment coverage banner, statusLabel scan, and added/updated E2E regressions (20/20 E2E, 39/39 unit, all 6 gates exit 0) | Independent Gemini re-verification of P03-A-fix2 | Manual permission verification remains Not Run |
| 2026-12-06 | Codex / OpenAI / GPT-6 | 03 / P03-B implement | Added timeline, hour detail, profile controls, windows panel, unit selector, DST/timeline E2E cases; typecheck/lint/format/test (39)/build pass. E2E blocked: sandbox Vite listen on 127.0.0.1:5173 → EPERM; evidence recorded, UI-004 screenshot unavailable. No assertion-level RED due server startup failure. | Hermes dispatches independent Gemini Step 2 verification and runs E2E in an environment permitting loopback. | Do not treat P03-B as verified; UI-004 grayscale screenshot pending; review user-limit classification/copy and window gating. |
| 2026-12-06 | Hermes / Google / gemini-4-hydrogen | 03 / P03-B E2E + UI-004 | Disambiguated E2E strict-mode locators, captured grayscale screenshot  (inspected clean), all 6 gates exit 0 (39 unit, 22 E2E) | Independent Gemini Step 2 verification on p03-b | Manual device/owner UI-003 review pending |
| 2026-12-06 | Hermes / Google / gemini-4-hydrogen | 03 close | P03-B + SHOULD-FIXes PASS (opencode/gemini-4-argon PASS-WITH-FIXES on a1936b0; Hermes/Google PASS on e979395, 39 unit + 23 E2E, all 6 gates exit 0); Phase 03 signed off under delegation (MVP Fases 00-03 complete) | Owner review of AD-005..AD-024, O-008, DSF-TC-UI-003 visual sign-off, and Phase 04 authorization | Manual physical-device checks & Tailscale Serve deployment remain for Phases 05-06 |
| 2026-12-06 | Codex / OpenAI / GPT-6 | 04 / P04 implementation | Added four-field LocalStorage preferences, app-shell-only SW/asset manifest, offline copy/retention behavior, unit/E2E cases, RTM and evidence. Typecheck, lint (one existing hook dependency warning), format, 42 unit tests and build pass. E2E blocked: Vite bind to `127.0.0.1:5173` returned `listen EPERM`; evidence records added. | Hermes runs E2E in permitted loopback environment and performs independent review before Phase 04 close | DSF-TC-DAT-001 and DSF-TC-CACHE-001 E2E pending; no software behavior gate marked Pass without execution |
| 2026-12-06 | Hermes / Google / gemini-4-hydrogen | 04 close | Fixed `App.tsx` cast/lint & `public/sw.js` crossorigin `cache.match(url.pathname)`, verified real SW offline reload on `vite preview` + 6/6 gates exit 0 (42 unit, 25 E2E), updated bilateral RTM & evidence; Phase 04 signed off under delegation | Extra UI phase planning & owner direction before Phase 05 | — |
| 2026-12-08 | Hermes / Anthropic / Claude Opus 5.5 | UI / Part A design | Stitch MCP connected; Impeccable installed (telemetry off); PRODUCT.md; direction TV Weather Map chosen by owner (degraded roll, seed:01f3a1621ebd231d); design/DESIGN.md; Stitch mobile + desktop mockups in design/stitch/ (one fix round). Map card = coordinates + wind compass (owner option a); Settings open by default. No app code changed. | Owner approval of design (A7), then Part B implementation | Tablet 820 px mockup not generated; mockups contain invented options listed in DESIGN.md §6 |
| 2026-12-08 | Hermes / Anthropic / Claude Opus 5.5 (impl. subagent OpenAI gpt-5.6-sol) | UI / Part B glassy build | Glassy dark dashboard: cloud-shader hero, liquid-glass chrome, composer with drone/settings, hour accordion, CSS-3D card deck, glassy hour detail, bento windows, map card; @fontsource-variable/rubik; SW cache v2; E2E opens Settings (AD-025/026). Gates: all 6 exit 0 (42 unit, 25 E2E). Evidence TEST_EVIDENCE/2026-12-08_DSF-TC-UI-004_3.md | Design polish commits (map card space, swipe affordance, collapsed hour label) | Owner approved direction 2026-12-08 |
| 2026-12-10 | Hermes / Anthropic / Claude Opus 5.5 | 05 automated | UI polish (5 commits), legal pages + Vercel headers, P05 run: 42 unit + 31 E2E Pass, 0 vulns, 0 CSP violations, dist PII/secret sweep clean; defect P05-D1 sunrise/sunset fixed; RTM updated. Evidence TEST_EVIDENCE/2026-12-10_P05-release-candidate_1.md | Owner manual device checks on Vercel preview, then production deploy | Owner sign-off of P05 manual checks |
