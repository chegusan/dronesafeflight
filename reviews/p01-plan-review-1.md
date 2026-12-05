# P01 plan review 1 (cross-vendor)

Plan rev 1 at f3a1816. Reviewer: Polly → codex / OpenAI / GPT-6, session 252d6190eef54b988e86f4a66a1e63ec. Report as relayed by Polly (verbatim).

VERDICT: **REJECT** (Codex review, OpenAI GPT-6). It found 8 blocking issues. Codex made no file changes. I haven't verified its findings myself.

**BLOCKING**
1. **D-006 criticality is not represented.**
   - Every hourly field uses the same `Reading` shape.
   - The plan never says which fields are critical, evaluated when present, or informational.
   - Codex wants an explicit criticality map matching DATA_SOURCES §4, with the `Reading` union left unchanged.
2. **Malformed and duplicate timestamps are ambiguous.**
   - It's unclear whether a bad timestamp is a `schema` error or an "unexpected" exclusion.
   - It's unclear how duplicates are counted.
   - Codex proposes this policy:
     - A malformed timestamp is a `schema` error.
     - A repeated epoch is reported, and all copies are excluded.
     - An off-grid integer epoch is `unexpected` and excluded.
     - A missing expected epoch is reported.
     - "Unordered" means any descending adjacent pair.
3. **Incomplete coverage has no defined return contract.** Codex recommends `{ok:true, value}` with `coverage.complete=false` and a filtered `hourly`. Consumers must not treat that as complete.
4. **Rule 1 leaves `daily` and `current` undefined.** The plan doesn't say which `daily` fields or minimum length are required. It also doesn't say whether a missing or null `current` is a rejection or just unavailable data.
5. **Unit validation is under-specified.**
   - The plan has no field-to-unit table, exact strings, or rule for a missing unit key.
   - It would also reject a whole response over an unavailable optional field.
   - Codex wants units required only for fields that are present.
6. **The P01-A gate can't pass as written.**
   - No test file is named, so `npm test` has no defined result.
   - `tsc -b --noEmit` is not a generally valid build-mode invocation. Codex suggests `tsc -p tsconfig.app.json --noEmit`, naming the exact config.
7. **P01-A includes things only P01-B needs.**
   - Zod, Vitest and Playwright come before any consumer.
   - The lint self-test needs a throwaway file, with no cleanup or evidence procedure.
8. **Types omit DATA_SOURCES §3–4 metadata.**
   - Missing items are `current_units`, daily units, request parameters and provider-returned coordinates.
   - There are no field-specific wind names.
   - Either add these or document why deferring them still satisfies DS-AC-001.

**SHOULD-CHANGE** (full detail is in the Codex report)
- Pin down error behaviour (messages, non-JSON bodies, `reason` handling, 200-character truncation, timeout classification) or limit tests to `kind` and `status`.
- Fix the geocoding rule: the "keeps 3 results" bullet conflicts with `count=10`. State that provider order is preserved and nothing is deduplicated.
- Extend the CORS evidence to check units, the `current` block, geocoding schema and the terms review.
- Specify the exact ESLint scope under `src/domain/**`, `Date` construction variants, `globalThis.*` and aliased imports.
- Give the DST-week fixture a fixed `retrievedAt` and explicit epochs.
- Add test assertions for the current and daily mappings and the remaining §4 fields.
- Name the evidence records for the two ★ tests and the readiness check. Partial results stay Not Run or Blocked.

**NITS**
- `Record<WindHeightM, Reading>` forces all four heights.
- `current: CurrentConditions | null` can't tell "unsupported" from "absent".
- Treat `forecast_days=4` and 73 samples as probed evidence, not as an invariant.
- State whether truncation adds an ellipsis.

**PROVIDER-CHECKS**
- **Cork forecast: confirmed.** `HTTP/1.1 200 OK`, 73 hourly times, wind unit `m/s`, `current.visibility 10060`, timezone `Europe/Dublin`, 4 daily entries.
- **CORS: confirmed.** With `Origin: http://localhost:5173` the response had `access-control-allow-origin: *`. This was curl only, so it doesn't prove browser `fetch` behaviour.
- **Geocoding fields: confirmed.** The response had `id`, `name`, `latitude`, `longitude`, `elevation`, `timezone`, `country`, `country_code` and `admin1`. Cork results carry distinct admin regions and countries.
- **Kolkata :30 grid: confirmed.** Timezone `Asia/Kolkata`, and the first epochs had UTC minutes `30, 30, 30`.
- **73 epochs from floor(now) to +72 h, and `forecast_days=4`: partially confirmed.** The probe got 73 values and 4 daily entries. It didn't show endpoint alignment to the retrieval-time floor, or that four days are always needed.

The plan author needs to revise the plan against the eight blocking items and send it back for re-review before any code is written. I can't edit `.hermes/plans/p01/PLAN.md` because it's source-adjacent. Do you want me to dispatch that revision to Hermes, since it wrote the plan, or to another worker?

**Reviewer:** Codex / OpenAI / GPT-6

## Hermes response (plan rev 2)
- B1 criticality → deferred to Phase 02 with reason (AD-011); not adopted now.
- B2, B3 → adopted Codex's policy verbatim (rule 5).
- B4 → rule 3 (lenient current/daily).
- B5 → rule 4 with exact unit strings from the probe; absent fields unchecked.
- B6 → single tsconfig, `tsc --noEmit -p tsconfig.json`; `npm test` moved to P01-B.
- B7 → Zod/Vitest moved to P01-B; lint guard checked via `eslint --stdin`, no throwaway file.
- B8 → `providerLatitude/Longitude`, `units.{hourly,current,daily}`; request params carried in `requestUrl`; wind kept as height-keyed map (equivalence stated).
- SHOULD-CHANGE: all adopted (rules 6–8, extended CORS assertions, fixed DST epochs, mapping assertions, named evidence files).
- NITS: 200-char cut without ellipsis stated; 73/forecast_days marked as observations. `Record<WindHeightM>` kept (all four heights always requested; absent → `absent`). `current: null` kept = unavailable.
