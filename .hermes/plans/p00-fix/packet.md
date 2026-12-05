project: DroneSafeFlight (/home/chegusan/SGTraining/DronSafeFlight)
packet: p00-fix — documentation-only fixes for review findings. Base tag `p00-fix-base`.
user_intent: Owner (Agus) delegated Phase 00 sign-off to the orchestrator (Hermes/Anthropic) once a different-vendor review passes. Review 1 (Anthropic) returned BLOCKED. The drafter vendor (OpenAI) fixes; Anthropic re-verifies. Commits on branch `p00-fix` are authorized by this packet. Do NOT push, do NOT merge, do NOT tag.

## Setup
`git -C /home/chegusan/SGTraining/DronSafeFlight worktree add -b p00-fix ../DronSafeFlight-p00-fix p00-fix-base` and work ONLY there. Use `cat`/`grep` if the Read tool is blocked.

## Step 1 — implement (worker: `codex`)
Read, in order: AGENTS.md, STATUS.md, DECISIONS.md, SRS.md, then `reviews/p00-docs-review-1.md` (the findings; each has file:line, evidence and minimal fix), then `AGENT_DECISIONS.md` rows AD-005 and AD-006.

Fix every BLOCKING 1–7 and SHOULD-FIX 1–7 item, and NITS 3–6, with these rules:
- EDIT THE BODY TEXT IN PLACE. Do not append another overlay. Any text that says a decision is "open", "not set", "unresolved", "72 samples / 71 hours", "not present/available in the workspace", or that allows forecast persistence (Dexie/IndexedDB forecast snapshots, runtime weather caching) must be rewritten to the settled DECISIONS (D-002…D-015, F-001…F-008) and cite the D-/F- ID. Then delete the now-redundant appended "Reconciled …" paragraphs, or reduce them to a short revision note, so each fact is stated once.
- BLOCKING 2 (SR parent IDs): add a parent SRS ID per SR rule ONLY where TRACEABILITY_MATRIX.md §4 already has that link. Where the RTM has none, write "— (no RTM link)". Remove Appendix B's unsourced mappings and its "same links" claim. Never invent links or IDs.
- BLOCKING 3: in DATA_SOURCES add the `waterResistance` profile field (values from DECISIONS D-005/D-010: both MVP profiles "None published", with official source URL and review date 2026-12-05), and a critical / evaluated-when-present / informational field table copied from D-006. State assessment heights 10/80/120 m and 180 m information-only (D-002).
- BLOCKING 7: align version references in STATUS.md baseline table, CHANGELOG.md and every amended document to DECISIONS v1.4 and the RTM's actual header version. Do NOT edit DECISIONS.md or TECH_STACK.md (AD-006: owner items). Correct CHANGELOG lines that say P00-08 is outstanding (it is done, Node 26, AD-001).
- SHOULD-FIX 6: write the precedence sentence exactly as decided in AD-005 into SAFETY_RULES §2 (or §5), citing D-004, F-001, F-003 and AD-005 (pending owner review).
- SHOULD-FIX 2: use the AGENTS.md string verbatim: "Meteorological guidance only — airspace restrictions not verified". SHOULD-FIX 3: heading "Proposed copy — owner approval required".
- SHOULD-FIX 5: add `cloud_cover` and `visibility` to the `current` mapping as "where available" (SRS-WEA-002), classified per D-006.
- SHOULD-FIX 7: Phase 01 dependency becomes "browser CORS check performed as the first Phase 01 task; failure stops Phase 01".
- Amended documents stay at v1.1, status Proposed; set Date 2026-12-05 and extend the existing revision note with "review-1 fixes (reviews/p00-docs-review-1.md)". TRACEABILITY_MATRIX keeps its version number and gets a revision-note line.
- Allowed files: SAFETY_RULES.md, DATA_SOURCES.md, ARCHITECTURE.md, TEST_STRATEGY.md, IMPLEMENTATION_PLAN.md, TRACEABILITY_MATRIX.md, STATUS.md (baseline table and Phase 00 task statuses only; append one handoff-log row), CHANGELOG.md. Everything else is read-only — in particular URS.md, SysRS.md, SRS.md, DECISIONS.md, TECH_STACK.md, AGENTS.md, AGENT_DECISIONS.md, reviews/.
- Never create, rename or renumber UR/SYS/SRS/AT/SR/DS/DSF-TC IDs. No new policy: if a fix needs a decision not in DECISIONS/AD-005, leave the text, and list it in your report as OPEN.
- Commit once: `docs(P00-01..07): apply review-1 fixes in place (reviews/p00-docs-review-1.md)`.

## Step 2 — verify (worker: `claude_code`, NOT codex)
Read DECISIONS.md and `reviews/p00-docs-review-1.md` first, then `git diff p00-fix-base..p00-fix`. For each BLOCKING/SHOULD-FIX/NIT item state FIXED / NOT FIXED / PARTIAL with file:line. Also check: `git diff --stat p00-fix-base..p00-fix` touches only allowed files; no ID added/renamed (`git diff p00-fix-base..p00-fix | grep -oE '^\+.*\b(UR|SYS|SRS|AT|SR|DS|DSF-TC)-[A-Z0-9-]+' ` vs removed side); `grep -nE 'open sign-off|not set here|71 elapsed|not present in the (current )?workspace|unavailable in the inspected|Dexie' SAFETY_RULES.md DATA_SOURCES.md ARCHITECTURE.md TEST_STRATEGY.md IMPLEMENTATION_PLAN.md` returns only text that is correct under DECISIONS. The verifier makes no edits.

expected_result: one final message:
COMMIT: <sha on p00-fix>
FILES: <diff --stat>
IMPLEMENTER: harness / vendor / model
PER-FINDING: one line per finding id → FIXED/PARTIAL/NOT FIXED, file:line
NEW-ISSUES: (numbered, file:line, evidence)
OPEN: (items codex could not fix without a new decision)
VERDICT: PASS | PASS-WITH-FIXES | BLOCKED
VERIFIER: harness / vendor / model
