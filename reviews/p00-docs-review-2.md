# P00 documentation review 2 — re-verification of p00-fix

Range: p00-fix-base..c12e5ce. Implementer: Polly → codex / OpenAI (model not recorded). Verifier: Polly → claude_code / Anthropic / Claude Sonnet 5.5. Polly session a27921971c024a8d9fdc415e54c28f8f.

## Verifier report (verbatim)

COMMIT: c12e5cecd81598747ebf500a7e40a2a36f192341 (branch `p00-fix`, one commit on `p00-fix-base`; nothing pushed, merged or tagged)

FILES:
```
 ARCHITECTURE.md        |  73 ++++++-------------
 CHANGELOG.md           |   8 +--
 DATA_SOURCES.md        | 116 ++++++++++++++----------------
 IMPLEMENTATION_PLAN.md | 145 +++++++++++++++-----------------------
 SAFETY_RULES.md        | 187 ++++++++++++++++++-------------------------------
 STATUS.md              |  31 ++++----
 TEST_STRATEGY.md       | 104 ++++++++-------------------
 TRACEABILITY_MATRIX.md |  46 ++++--------
 8 files changed, 266 insertions(+), 444 deletions(-)
```

IMPLEMENTER: codex / OpenAI. The model name isn't recorded in the commit or the report.

PER-FINDING:
- BLOCKING 1: FIXED. SAFETY_RULES.md:60, :66, :79, :108-110, :122.
- BLOCKING 2: FIXED. SAFETY_RULES.md:36-122. Every SR rule has a parent SRS ID or "— (no RTM link)", checked against RTM §4. Appendix B is gone.
- BLOCKING 3: FIXED. DATA_SOURCES.md:58, :62 (restored `current` mapping), :66-72 (D-006 table), :79 (`waterResistance`, both profiles "None published", review date 2026-12-05).
- BLOCKING 4: FIXED. ARCHITECTURE.md:89-99, :163-165.
- BLOCKING 5: FIXED. TEST_STRATEGY.md:51-52, :79-81, :94.
- BLOCKING 6: FIXED. IMPLEMENTATION_PLAN.md:43-45, :173-189, :322-325.
- BLOCKING 7: PARTIAL. STATUS.md:33-40, CHANGELOG.md:8 and :12, the P00-08 lines, and the amended docs all now say DECISIONS v1.4 and RTM v1.4. DECISIONS.md itself has no "Revision 1.4" line, and I wasn't allowed to edit it (see OPEN 1).
- SHOULD-FIX 1: FIXED. DATA_SOURCES.md:56, :59.
- SHOULD-FIX 2: FIXED. SAFETY_RULES.md:140 uses the AGENTS.md string verbatim.
- SHOULD-FIX 3: FIXED. SAFETY_RULES.md:134 is headed "Proposed copy — owner approval required".
- SHOULD-FIX 4: FIXED. TRACEABILITY_MATRIX.md:62, :68, :93.
- SHOULD-FIX 5: FIXED after a follow-up. The first commit had dropped the `current` mapping. It is restored at DATA_SOURCES.md:62, with `cloud_cover` and `visibility` marked "where available" and classified per D-006.
- SHOULD-FIX 6: FIXED. SAFETY_RULES.md:30 carries the AD-005 precedence sentence and cites D-004, F-001 and F-003. It also says "pending owner review".
- SHOULD-FIX 7: FIXED. IMPLEMENTATION_PLAN.md:103.
- NITS 3-6: FIXED.

The verifier also checked the constraints:
- **Files touched:** only the allowed files. STATUS.md has one new handoff row, and the earlier Codex row is unchanged.
- **IDs:** no ID was added or renamed.
- **Stale-text grep:** the only hit is DATA_SOURCES.md:113 ("no Dexie/IndexedDB"), which is correct under D-011.

NEW-ISSUES: none blocking. Two things to know:
1. AD-005 is written into normative rule text in five places while it's still pending owner ratification. Each place says so. If the owner rejects it, SAFETY_RULES.md:30 and :57, DATA_SOURCES.md:113, ARCHITECTURE.md and IMPLEMENTATION_PLAN.md need edits.
2. SAFETY_RULES.md §6 doesn't spell out two D-003 behaviours. It doesn't list every Caution reason, and it doesn't show the SRS-WIN-004 "no favourable window identified" message. This wasn't a review-1 finding.

OPEN (needs an owner decision):
1. DECISIONS.md needs a "Revision 1.4" note citing the owner instruction for F-001 to F-008. It's outside the allowed files and needs a recorded owner instruction.
2. TECH_STACK.md reads "Version 1.1 / Approved". The owner must record the instruction or revert the label.
3. AD-005 ratification, O-005 and the Phase 00 sign-off are pending, and Phase 01 needs separate authorization.
4. AGENTS.md has two "§8" sections, so RTM F-004's "AGENTS.md §8" citation is ambiguous.

VERDICT: PASS

VERIFIER: claude_code / Anthropic / Claude Sonnet 5.5 (claude-sonnet-5-5)

## Hermes review (Anthropic / Claude Opus 5.5)

Independent checks on c12e5ce:
- Files touched = the 8 allowed files only (`git diff --name-only`).
- Every requirement/test ID present only on the added side already exists in the base SRS/RTM/SAFETY_RULES/DATA_SOURCES; no ID invented or renumbered.
- Stale-text grep (`open sign-off|not set here|71 elapsed|not present in the workspace|unavailable in the inspected|remain open`) → no hits.
- `git diff --check`: only the 4 header lines ending in two spaces (Markdown hard line break, same as existing headers) — accepted.
- AD-005 precedence sentence present (SAFETY_RULES §2) and marked pending owner review; `waterResistance` present (DATA_SOURCES §5).

Carried forward (not Phase 00 blockers):
- New-issue 2 (SAFETY_RULES §6 does not list every D-003 Caution reason nor the SRS-WIN-004 message): DECISIONS D-003 controls; Phase 02 plan implements and tests both.
- OPEN 1–2 → owner action O-008 (AD-006). OPEN 4 (duplicate "§8" in AGENTS.md) → owner, AGENTS.md is owner-maintained.

VERDICT: PASS. Phase 00 signed off under the owner's delegation (AD-004) on 2026-12-05.
