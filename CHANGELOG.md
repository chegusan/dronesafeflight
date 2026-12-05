# DroneSafeFlight documentation changelog

**Package date:** 2026-12-05 (Europe/Dublin)  
**Package status:** proposed supporting-document revisions; approved findings F-001–F-008 recorded. Documentation only.

## Controlling baseline

`DroneSafeFlight-phase00-docs.zip` (supplied by owner) controls URS FW-URS-001 v1.0, SysRS FW-SYSRS-001 v1.0, SRS FW-SRS-001 v1.0, DECISIONS DSF-DEC-001 v1.3, RTM DSF-RTM-001 v1.3, AGENTS.md, STATUS.md, CLAUDE.md and GEMINI.md. Approved requirement text and IDs are preserved. Separately supplied support documents provide the source content for ARCHITECTURE, DATA_SOURCES, IMPLEMENTATION_PLAN, SAFETY_RULES, TECH_STACK and TEST_STRATEGY.

## Changes in this package

- Proposed v1.1 reconciliations to six supporting documents, with an explicit F-001–F-008 controlling amendment and exact references to D-002–D-015.
- DECISIONS DSF-DEC-001 v1.4 records F-001–F-008 as approved interpretations while retaining proposed status for supporting-document revisions.
- RTM DSF-RTM-001 proposed v1.4 adds trace links for F-001–F-008 and preserves all test statuses as Not Run.
- STATUS records proposed draft completion, owner review pending, no Phase 01 authorization, and P00-08 still outstanding because no exact Node.js pin was supplied.
- AGENTS.md distinguishes documentation verification from software verification and reiterates the authorization gate.
- IMPLEMENTATION_PLAN clarifies Phase 05 private-deployment authorization, Phase 06 post-deployment checks and rollback, and Phase 07 personal validation.
- TECH_STACK aligns MVP persistence/offline rows with D-011.
- Exact wind conversions are expressed from km/h boundaries rather than rounded m/s constants.
- Safety rule parent mappings and proposed user-facing copy for forecast limits, hourly-window limits, non-authorization, pilot-review windows and the 180 m label are included.

## Audit findings and limits

- Phase 00 ZIP included nine files; the provided support folder included ten named documents (three duplicate baseline requirement/traceability documents and six dependent documents plus a repeated SRS/URS set). Baseline ZIP versions were selected for controlling documents.
- `TECHNICAL_VALIDATION.md` / the raw TD-001 report was not present in the ZIP or supplied file list. It was not fabricated or included. Secondary summaries in source docs remain clearly identified as unverified summaries.
- F-001–F-008 approved interpretations are distinct from approval of revised documents. The supporting documents and RTM remain proposed pending owner review.
- Existing approved requirement, acceptance, safety-rule and project test IDs were not renumbered. New F finding labels are carried from the prior review and are not requirement IDs.
- No implementation or tests were performed; all verification statuses remain as in baseline (Not Run).
- P00-08 (Node.js LTS pin) remains incomplete. Phase 00 and owner approval remain open; Phase 01 is not authorized.

## File register

`URS.md`, `SysRS.md`, `SRS.md`, `TRACEABILITY_MATRIX.md`, `DECISIONS.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `STATUS.md`, `ARCHITECTURE.md`, `DATA_SOURCES.md`, `IMPLEMENTATION_PLAN.md`, `SAFETY_RULES.md`, `TECH_STACK.md`, `TEST_STRATEGY.md`, `CHANGELOG.md`.
