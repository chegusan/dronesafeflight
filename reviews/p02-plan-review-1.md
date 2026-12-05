# P02 plan review 1 (cross-vendor)

Plan rev 1 (uncommitted working tree). Reviewer: Polly → codex / OpenAI / GPT-6, session afad00ec850c4beaaf0ed55c9582b15f. Verbatim relay.

**Cross-vendor review of the Phase 02 plan (rev 1): REJECT**

Codex (OpenAI) reviewed `.hermes/plans/p02/PLAN.md`. It was read-only and wrote no files. You asked for APPROVE or fixes, and the plan has two blocking problems that need Hermes to revise it. Rules 1–13 otherwise match SAFETY_RULES and DECISIONS.

**Blocking**
1. **§10, missing or invalid profile.** The plan makes every slot Insufficient when the profile is `null` or invalid. That can hide a known Unfavourable result.
   - SAFETY_RULES §2 says: "`Unfavourable > Insufficient data > Caution > Favourable`".
   - SAFETY_RULES §5 says: "A known Unfavourable condition remains Unfavourable and is not hidden by missing data."
   - Replacement text: a missing or invalid profile adds an Insufficient reason (`no-profile` or `profile-invalid`) to each slot. Known weather is still assessed against `DEFAULT_LIMITS`, and reasons combine via `PRECEDENCE`, so a known Unfavourable stays Unfavourable. Invalid user limits are never used. No slot without a valid selected profile can be Favourable.
2. **AD-014 and §12, timezone and daylight availability.** The plan says "the timezone is not needed for the filter". SR-DAY-001 requires the selected location's "local date/timezone". SR-DAY-003 says that if "sunrise/sunset or the location timezone is missing or invalid", the daylight-filter result must be reported as unavailable. The `Assessment` contract has no field for that result, and the tests only cover `daily: []`.
   - Replacement text: with the filter on, use the slot's local date and the location's valid timezone. If sunrise, sunset or timezone is missing or invalid, report daylight filtering as unavailable and omit the affected periods from filtered candidates. Add a daylight-availability field to `Assessment`. Add tests for missing and invalid timezone and for missing and invalid sunrise/sunset. With the filter off, slot statuses do not change and daylight is not reported unavailable.

**Should change**
1. **Reason metadata and ordering are underspecified.** Not every reason code has a `rule` and `field` mapping, including `missing-critical`, `unavailable-optional`, `no-profile` and `profile-invalid`.
   - `info` reuses `Reason`, but `unavailable-optional` contributes no status.
   - Ordering of profile reasons and window reasons is undefined.
   - Dedupe by `code+field` doesn't say which value is kept.
   - Fix: make `info` a separate type without `status`. Order slot reasons by rule-check order, then profile reasons. Order window reasons chronologically, then by rule-check order, and keep each distinct value.
2. **Daily-entry matching is ambiguous.** "Some `daily` entry" doesn't say which entry applies. Fix: use only the `DailySun` entry whose local date, in the location's timezone, matches the slot start's local date.
3. **`assess.ts` ownership.** P02-A creates it and P02-B lists it again without saying it is edited. Fix: P02-B edits `assess.ts` to add `assessForecast`, keeping `freshnessOf` and `assessSlot`, and adds `windows.ts`.

**AD review**
- **AD-012: GAP-OK.** D-008 doesn't say how one user bound maps to the caution and unfavourable bands, and the tightening is conservative. The plan should pin the exact comparisons and validation behaviour.
- **AD-013: GAP-OK.** No clock-skew tolerance is defined, so treating `retrievedAt > now` as unknown and Insufficient is conservative.
- **AD-014: CONTRADICTS-RULE (SR-DAY-001, SR-DAY-003).** The whole-hour treatment is a conservative fill for a real gap. The "timezone not needed" part contradicts those two rules.
- **AD-015: GAP-OK.** D-003 and D-009 don't forbid overlapping windows, so listing both maximal runs is fine.

**Nits**
- Boundary arithmetic checks out:
  - `20/3.6 − 1e-9` is below the wind caution boundary.
  - `35.0001 °C` is Caution.
  - `1999.9 m` is Unfavourable.
  - Age 30 min + 1 s is Ageing, and 120 min + 1 s is Stale.
  - `F F C F F` gives two favourable runs and one enclosing pilot-review run.
  - A 07:00–08:00 slot with sunrise at 07:24 is excluded.
- Wind, gust, rain, probability, temperature, visibility, WMO codes, freshness, grid, no altitude gust and >10 m never Favourable all match the rules.
- `now` is passed in and there is no clock access, so the ESLint domain guard is not a problem.
- P02-A's helpers all have consumers in that packet, and no unneeded abstraction stood out.

**Owner decision needed:** AD-014 as written contradicts approved rules (SR-DAY-001, SR-DAY-003), so the owner should see the corrected version before it is accepted.

**Next step:** Hermes revises the plan with the two blocking fixes and the three should-change items, then I send the revision back to codex for re-review. Nothing was implemented or dispatched beyond this review.

Reviewer: Codex / OpenAI / GPT-6

## Hermes response (plan rev 2)
- B1 adopted: missing/invalid profile adds an Insufficient reason; weather still assessed with DEFAULT_LIMITS; known Unfavourable stays visible (rule 10, test added).
- B2 adopted: daylight uses the slot's local date in the location timezone; `Assessment.daylight.unavailableSlots`; tests for invalid timezone and missing sunrise added. AD-015 rewritten (no longer contradicts SR-DAY-001/003).
- SC1: `Info` type without status; `rule`/`field` table; ordering and window-reason dedupe defined (rules 9, 12).
- SC2: covered by B2 (local-date match). SC3: P02-B edits `assess.ts`, adds `windows.ts`.
- AD numbers shifted +1 (AD-012 was taken by the owner-approved `@types/react*` decision): plan AD-013…AD-016.
