# P00 documentation review 1 (cross-vendor)

Packet: `.hermes/plans/p00-review/packet.md` at 07a8bab. Drafter: OpenAI/Codex. Reviewer output below, verbatim; Polly session d16ddc9d23d7442fad624cc81c27ed5a. Repo verified unchanged after the read-only run (sha256 of all *.md).

I've finished reading all 13 files, so this is the final report. It's a documentation-only review, so I ran no software tests.

Line numbers are per-file as shown by `grep -n`.

**VERDICT: BLOCKED**

The amendments are overlays. The old v1.0 body text, including open issues and "not set" statements, stays in place and contradicts D-002–D-012. Neither the added text nor any other text says the overlay wins. There is also a version-label mismatch (DECISIONS/RTM v1.4 vs v1.3 everywhere else) and several P00 scope items are missing.

## BLOCKING

1. **P00-01: SAFETY_RULES body still contradicts D-004, D-007 and D-003/D-009.**
   - Lines 78, 97, 126–138 and 150:
     - `SAFETY_RULES.md:78`: "The status effect of Ageing is an open sign-off decision".
     - `SAFETY_RULES.md:97`: "No thunderstorm mapping is approved by this document yet".
     - `SAFETY_RULES.md:126–138`: §10 still lists all 11 issues as open.
     - `SAFETY_RULES.md:150`: SR-AC-009 requires "open issues 1–11 are resolved".
     - `SAFETY_RULES.md:84`: §6 has no Favourable / Pilot-review window split and no 2-slot minimum.
   - Conflicts with D-004 ("Ageing … at least Caution"), D-007 (95/96/99 → Unfavourable), D-003 and D-009.
   - STATUS P00-01 requires closing "open issues 1–7 and 10 by reference".
   - Only an appended paragraph at lines 176–178 gives the disposition.
   - Minimal fix: edit SR-DATA-004, SR-STORM-002 and §6 in place. Mark issues 1–7 and 10 "Closed → D-0xx", and rewrite SR-AC-009 to match.

2. **P00-01: "Add the SRS parent ID to each SR rule" is not done per rule.**
   - Only a grouped Appendix B (lines 181–193) exists.
   - Line 183 says the mapping "correspond[s] to the same links in `TRACEABILITY_MATRIX.md`". That is false in places:
     - `SAFETY_RULES.md:191` maps SR-DAY-001–005 to SRS-WIN-001–004. The RTM only has SR-DAY-003 → SRS-WEA-003 (RTM:71).
     - `SAFETY_RULES.md:190` maps SR-WIN to SRS-FCT-006. The RTM:82 marks SRS-FCT-006 as a "Gap".
     - `SAFETY_RULES.md:192` maps SR-PROFILE to SRS-DRN-005. The RTM has no such link.
     - SR-ALT → SRS-WND-008 is not in the RTM, which links WND-008 only to D-002 (RTM:90).
   - Appendix B therefore creates SR→SRS links with no source.
   - Minimal fix: add a Parent column per rule in §3, §4–§8 and §9, using only links that already exist in RTM §4. Drop the "same links" claim, or reconcile both sides.

3. **P00-02: required content missing.**
   - `waterResistance` and the manufacturer source (D-005/D-010): `grep` finds no `waterResistance` and no water-resistance field anywhere in DATA_SOURCES.
   - Critical/optional/informational field classification (D-006): none is stated.
     - `DATA_SOURCES.md:132` still reads "Confirm which fields are critical".
     - `DATA_SOURCES.md:64` still says "informational unless SRS explicitly makes it decision-critical".
   - Supported heights (D-002):
     - Line 75 still says "tested heights: 10, 80, 120, 180 m".
     - Assessment heights 10/80/120 and 180 m info-only are not stated in §4.
   - Stale body text:
     - `DATA_SOURCES.md:53`: "72 samples spanning 71 elapsed hours … endpoint-inclusivity … remain open". D-012 is 73 inclusive samples.
     - `DATA_SOURCES.md:45`: the IndexedDB source row says "Optional validated forecast snapshots … if enabled". D-011 is no forecast persistence.
     - `DATA_SOURCES.md:98` and `DATA_SOURCES.md:101` say Ageing effect is open, and conflict with D-004.
     - `DATA_SOURCES.md:127–136` lists open issues 1–4 that D-004/D-006/D-012 settle.
   - Minimal fix: edit §2, §3, §4, §5, §6 and §10 in place. Add a `waterResistance` profile field plus source URL/date, and a critical/optional/informational table per D-006.

4. **P00-03: ARCHITECTURE body contradicts D-004/D-011/D-012 and nothing says the overlay wins.**
   - `ARCHITECTURE.md:106`: "72 timestamps spanning 71 elapsed hours … remain open".
   - `ARCHITECTURE.md:108`: "maximum acceptable stale age are **not set here**".
   - `ARCHITECTURE.md:116`: "Dexie/IndexedDB may persist normalized forecast…".
   - `ARCHITECTURE.md:180`: "Freshness and stale limits | No thresholds approved".
   - `ARCHITECTURE.md:190`: the §13 "Future documents" line is unchanged; STATUS P00-03 requires it to say they now exist.
   - Minimal fix: edit §6, §7, §12 and §13 in place, or add an explicit "this section supersedes §6/§7/§12 text" sentence. DATA_SOURCES:157 has such a sentence; ARCHITECTURE has none.

5. **P00-04: TEST_STRATEGY items missing.**
   - G1 and G3 (lines 95 and 97) were not edited.
     - Neither names the RTM version.
     - G3 does not state the D-015 definition: "verifies a SYS-SAF-* requirement or an SR-* safety rule, plus DSF-TC-NF-001", 24 tests.
   - "Source SRS unavailable" text remains:
     - `TEST_STRATEGY.md:35`: "were not present in the workspace".
     - `TEST_STRATEGY.md:75`: "Once the source SRS … are available".
     - `TEST_STRATEGY.md:137`: "not available in the workspace".
   - Stale body text: line 68 ("72 hours … span 71"), line 69 ("Ageing … unresolved") and §9 (lines 118–129) remain.
   - Minimal fix: edit G1/G3 and delete or replace those lines.

6. **P00-06: IMPLEMENTATION_PLAN "unavailable" text and Phase 04 scope.**
   - "URS/SysRS/SRS unavailable" text remains:
     - `IMPLEMENTATION_PLAN.md:60–62`: "Not available; ID/version/status unknown".
     - `IMPLEMENTATION_PLAN.md:122`: "No approved requirement IDs available".
     - `IMPLEMENTATION_PLAN.md:218`: "Exact requirement IDs unavailable".
     - `IMPLEMENTATION_PLAN.md:338`: "Missing approved URS, SysRS, and SRS".
     - `IMPLEMENTATION_PLAN.md:361`: "unavailable in the inspected repository".
   - Phase 04 was retitled but not fully reduced. `IMPLEMENTATION_PLAN.md:196` still reads "If persistence approved, store only validated normalized records…". The Deliverables and Entry gate still cover "repository/schema" and "runtime caching". The Phase 04 row in the §4 table (line 81) is unchanged.
   - Stale open-decision text: line 45 and §9 items 4–11 (lines 341–348) still treat settled D-003/D-004/D-007/D-008/D-012 items as open.
   - Minimal fix: update the §3 source register to the real v1.0 IDs and statuses, and remove the "unavailable" statements. Strip the persistence/Dexie tasks from Phase 04 and fix the §4 row.

7. **Version/label inconsistency across documents.**
   - DECISIONS header is v1.4 (`DECISIONS.md:4`).
     - It has no "Revision 1.4" note; lines 6–8 stop at 1.3.
     - The F-001–F-008 section was appended without any record of who approved it.
     - AGENTS rule 6 requires an owner instruction in STATUS to edit DECISIONS. STATUS:74 only says "F-001–F-008 are approved interpretations".
   - STATUS baseline table says DECISIONS 1.3 (`STATUS.md:33`) and lists the amended docs as "1.0 … amendment pending" (`STATUS.md:36–40`). The amended docs are labelled v1.1.
   - The same stale "DECISIONS v1.3 / RTM v1.3" sentence is repeated in the first paragraph of every amendment block: `SAFETY_RULES.md:11` and the five other amended docs.
   - `CHANGELOG.md:8` says "DECISIONS … v1.3" but `CHANGELOG.md:12` says v1.4.
   - CHANGELOG lines 15 and 29 still say P00-08 is outstanding. STATUS:58 says it is done (Node 26).
   - Minimal fix: add a DECISIONS "Revision 1.4" line citing the owner instruction. Align STATUS, CHANGELOG and the six amendment blocks to DECISIONS v1.4 and RTM v1.4. Correct CHANGELOG lines 15 and 29.

## SHOULD-FIX

1. **P00-05: wind direction convention placed outside §4.**
   - `DATA_SOURCES.md:151` has "direction the wind blows from … degrees true" in the appended section, not in the §4 table (lines 73 and 76).
   - STATUS requires it "in §4".
   - Fix: add it to the `windDirection*` rows of §4.

2. **P00-07: guidance-only copy deviates from AGENTS.**
   - `SAFETY_RULES.md:168`: "Weather guidance only. … Airspace restrictions and other legal requirements have not been checked."
   - AGENTS.md:38 requires "Meteorological guidance only — airspace restrictions not verified". RTM:178 (DSF-TC-ASM-003) tests for exactly "meteorological guidance only" and "airspace restrictions not verified".
   - The copy also uses "legal", which is on AGENTS' forbidden list, though it is not said about a flight.
   - Fix: use the AGENTS string verbatim.

3. **P00-07: heading wording.**
   - `SAFETY_RULES.md:162` reads "Proposed user-facing copy (owner approval required)". STATUS asks for "Proposed copy — owner approval required". This is acceptable but not exact.

4. **RTM links to P00 tasks are not updated.**
   - RTM:82, 88 and 113 still read "Gap: no rule text yet (STATUS task P00-07)" and similar. Appendix A now exists.
   - RTM:7, 40–44 still say "Supersedes v1.1", "DSF-DEC-001 v1.3" and DSF-DSS/SAR/TS "v1.0 … amendments pending".
   - Fix: point these rows at SAFETY_RULES Appendix A and DATA_SOURCES §4, and update the source table.

5. **P00-02: `current` block mapping is incomplete.**
   - `DATA_SOURCES.md:149` omits `cloud_cover` and `visibility`, which SRS-WEA-002 lists "where available". It also does not say which `current` fields are critical.
   - Fix: add those fields, or state why they are excluded.

6. **Stale versus known-adverse precedence is ambiguous.**
   - D-004 says stale slots "cannot be Favourable or Caution … Insufficient data (stale)".
   - SAFETY_RULES:47 ranks `Unfavourable > Insufficient data`.
   - F-001 says "yields Insufficient … known adverse … remain visible".
   - The overall state of a stale slot with a known Unfavourable input is not stated. It must not be left to implementers (AGENTS rule 4).
   - Fix: add one sentence in SAFETY_RULES §2 or §5 quoting D-004 and F-001/F-003.

7. **P00-06: Phase 01 dependency is circular.**
   - `IMPLEMENTATION_PLAN.md:120` lists "actual browser CORS tested successfully" as a Phase 01 dependency.
   - Line 124 makes performing that check a Phase 01 task.
   - Fix: reword the dependency to "CORS check performed as the first Phase 01 task".

8. **TECH_STACK.md was edited and is inconsistent.**
   - It now reads "Version 1.1 — proposed" and "Status: Approved" (`TECH_STACK.md:3–4`). STATUS lists it at 1.0 Approved.
   - AGENTS rule 6 forbids editing it without an owner instruction. CHANGELOG:16 admits it was changed.
   - It is outside P00-01…07, so I did not review its content.
   - Fix: record the owner instruction, or revert the label.

## NITS

1. `AGENTS.md:81 and 93`: two sections are numbered "## 8".
2. RTM:265: F-004 cites "AGENTS.md §5". The documentation-verification text is in the second "§8" (AGENTS.md:93–95).
3. Amended docs keep "Date: 2026-12-04" (`SAFETY_RULES.md:6` and the others) although the revision is 2026-12-05.
4. `SAFETY_RULES.md:32`, `SAFETY_RULES.md:154` and `DATA_SOURCES.md:142` still say "referenced conversation" and "SRS … not present in the current workspace".
5. TEST_STRATEGY:134–136 and IMPLEMENTATION_PLAN:355–360 list the supporting documents at v1.0.
6. `TEST_STRATEGY.md:75` says "Once the source SRS … are available", but the amendment at line 161 says they are present.

## CONFIRMED-OK

- **P00-01:** the substantive additions in the overlay match D-002/D-003/D-004/D-006/D-007/D-008/D-009/D-012: 10/80/120 m assessment heights, 180 m info-only, Ageing → at least Caution, stale → Insufficient, and the 2-slot minimum. Wind and gust expressions are exact (`<20`, `20 to <30`, `>=30` km/h; `<25`, `25 to <35`, `>=35`). Precipitation > 0 mm is Unfavourable and 120 min is Ageing. The body-text and SRS-parent gaps are in BLOCKING 1–2.
- **P00-02:** the 73-inclusive coverage, expiry (`t+1h<=now`), freshness bands and memory-only/no-Dexie text in `DATA_SOURCES.md:147–157` match D-004/D-011/D-012. The gaps are in BLOCKING 3.
- **P00-03:** the appended boundary (`ARCHITECTURE.md:193–`) matches D-011/D-012 and F-001/F-006. The domain-clock rule is kept. The body contradictions are in BLOCKING 4.
- **P00-04:** the UI-004 colour-independence and NF-008 performance additions are present (`TEST_STRATEGY.md:149–155`) and the cross-vendor rule is present (line 147). G1/G3 and the "unavailable" text are in BLOCKING 5.
- **P00-05:** the content is correct (from, degrees true, 0–360, SRS-WND-006). Only the location is wrong (SHOULD-FIX 1).
- **P00-06:**
  - §6 is renamed "Agent execution protocol" (`IMPLEMENTATION_PLAN.md:284`) and points to AGENTS (line 369).
  - No "Codex" remains in IMPLEMENTATION_PLAN.
  - The F-008 Phase 05/06 resolution and the cross-vendor rule for Phases 01–02 (line 372) are present.
  - Remaining gaps are in BLOCKING 6.
- **P00-07:** all five copy items are present in Appendix A (`SAFETY_RULES.md:162–174`) and marked proposed. None uses "safe", "approved", "cleared", "authorised" or "waterproof" about a flight, and the 180 m text matches D-002. Only the guidance-only wording deviates (SHOULD-FIX 2).

Identifier checks:
- No requirement, SR, DS or DSF-TC identifier was renumbered or invented.
- RTM has 24 ★ tests, matching D-015.
- The 76 SRS requirements (73 MUST, 3 SHOULD) match SRS.md.
- Every DSF-TC ID referenced in RTM §4 is defined in RTM §6.
- SR and DS IDs cited in the RTM exist in SAFETY_RULES and DATA_SOURCES.

## PHASE-01-ENTRY-RISKS

- Phase 01 depends on an "approved data contract". DATA_SOURCES is still Proposed, and O-005 and the Phase 00 sign-off are not yet recorded in STATUS.
- AGENTS.md:95 requires separate recorded Phase 01 authorization after Phase 00 sign-off. None exists.
- An implementer reading DATA_SOURCES §3/§4/§6 will find "open" and "72 samples/71 hours" text that contradicts D-012 and D-004, which AGENTS rule 4 says to stop on.
- The critical-field list and `waterResistance` are absent from DATA_SOURCES. Phase 01 cannot define the Zod schemas without them.
- The Phase 01 CORS dependency is circular (SHOULD-FIX 7).
- The first Phase 01 references (IMPLEMENTATION_PLAN:122) say "No approved requirement IDs available", which is false.
- Phase 02 depends on safety rules whose body text says ageing and WMO mapping are open. This is not a Phase 01 blocker but it must be fixed before Phase 02.

REVIEWER: claude_code (claude-native) / Anthropic / Claude Sonnet 5.5 (claude-sonnet-5-5)
