# Phase 02 plan — Domain and assessment (rev 4)

Status: rev 4 (owner-authorised; text-only) — rev 4 changes: PROFILE-004 control case is now a valid stricter limit `gustMaxMps: 5/3.6` (tightens the default rather than relaxing it) with a gust slot below it asserting no `profile-invalid`; each of the six new DSF-TC-DAY-001 cases adds a control slot/window on an unaffected local date that must remain a window candidate (proves (c)–(f) do not over-exclude). 3rd re-review limited to these two points. Prior: rev 3 (owner-authorised) after plan review 1 (codex / OpenAI / GPT-6: REJECT, 2 blocking — `reviews/p02-plan-review-1.md`) and the rev 2 re-review feedback: DSF-TC-DAY-001 gains six missing/invalid timezone-sunrise-sunset cases, AD-015/§12 state the timezone rule explicitly, PROFILE-004 cites the AD-013 validity rule. Re-review pending. Entry gate: Phase 01 signed off.
Author: Hermes / Anthropic / Claude Opus 5.5. Implementer: Polly → `codex` (OpenAI). Verifier: Polly → `claude_code` (Anthropic), who per AGENTS.md "Cross-vendor verification" reads SAFETY_RULES/DECISIONS first and writes the §9 boundary tests independently.
Authority: DECISIONS D-002…D-012 > SAFETY_RULES v1.1 (DSF-SAR-001) > this plan. AGENT_DECISIONS AD-005, AD-013…AD-016 fill gaps; each is logged for owner review.
Inputs: Phase 01 types (`src/domain/weather/types.ts`, `src/domain/location/types.ts`) unchanged.

## Policy choices this plan makes (logged as AD rows, pending owner review)

- **AD-013 user limits (D-008, SRS-DRN-002):** a profile may set `sustainedWindMaxMps`, `gustMaxMps`, `minTempC`, `maxTempC` (all optional). Each is an Unfavourable bound using the default's operator (`>=` max, `<` min, `>` maxTemp). Effective bound = stricter of default and user. Caution band start = stricter of default caution start and the effective bound (so a very strict limit can remove the Caution band, never add Favourable). Precipitation needs no user field (`> 0 mm` is already strictest). A limit that is non-finite, ≤ 0 (wind/gust), relaxes a default, or inverts (`minTempC >= maxTempC`) makes the profile invalid: its limits are never used, weather is assessed with the defaults, and every slot gets an Insufficient `profile-invalid` reason (rule 10; SR-DATA-006, SR-PROFILE-004).
- **AD-014 freshness clock skew:** `retrievedAt > now` → freshness unknown → every slot Insufficient (`freshness-unknown`). Zero tolerance; DATA_SOURCES leaves the tolerance unset.
- **AD-015 daylight (SR-DAY-001/003):** the slot's local date is its start `t` formatted in the location's IANA timezone (`Forecast.timezone`, via `Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })`). The matching `DailySun` is the one whose `date` has the same local date. Daylight is **unavailable** for the slot if `Forecast.timezone` is absent, empty or not a valid IANA zone (decided by an explicit check, not by whatever the formatter does with the value: implementations must not rely on `Intl` throwing or on its fallback behaviour), no daily entry matches, or its `sunrise`/`sunset` is not `ok` (absent, null, malformed or unparseable). Otherwise the slot is in daylight iff the whole hour lies inside: `sunrise <= t && t + 1 h <= sunset`; else it is night. With the filter on, unavailable and night slots are not window candidates, and unavailable slots are reported. With the filter off nothing is reported and nothing is omitted.
- **AD-016 overlapping windows:** Favourable windows = maximal runs (≥ 2) of Favourable slots. Pilot-review windows = maximal runs (≥ 2) of Favourable-or-Caution slots containing ≥ 1 Caution. A Pilot-review window may contain a Favourable window; both are listed (the Favourable one is the stronger statement and the Pilot-review one lists its Caution reasons).
- AD-005 (stale + known Unfavourable → Unfavourable) falls out of the precedence order; no special code.

## Contracts (binding)

```ts
// src/domain/assessment/types.ts
export const RULESET_VERSION = 'DSF-SAR-001 v1.1'; // DSF-TC-ASM-004
export type Status = 'favourable' | 'caution' | 'unfavourable' | 'insufficient';
export const PRECEDENCE: Record<Status, number> = { favourable: 0, caution: 1, insufficient: 2, unfavourable: 3 };
export type AltitudeM = 10 | 80 | 120; // 180 not selectable (D-002)
export type ReasonCode =
  | 'wind' | 'gust-10m' | 'gust-unknown-at-altitude' | 'precipitation' | 'precipitation-probability'
  | 'temperature' | 'visibility' | 'thunderstorm' | 'weather-code-unknown'
  | 'missing-critical' | 'unavailable-optional' | 'forecast-ageing' | 'forecast-stale' | 'freshness-unknown'
  | 'no-profile' | 'profile-invalid';
export interface Reason {
  code: ReasonCode; status: Status; // status this check contributed ('favourable' reasons are omitted from output)
  field?: string;   // normalized field name, e.g. 'windSpeedMps[80]', 'windGusts10mMps'
  value?: number;   // canonical value that was compared (m/s, mm, %, °C, m, WMO code, minutes for age)
  limit?: number;   // the bound that was crossed (canonical units)
  rule?: string;    // SR-WIND-001, SR-GUST-001, SR-ALT-003, SR-DATA-004, …
}
export interface Info { code: 'unavailable-optional'; field: 'precipitationProbabilityPct' | 'visibilityM' } // no status: contributes nothing
export interface SlotAssessment { time: number; status: Status; reasons: Reason[]; info: Info[] }
export type Freshness = { band: 'recent' | 'ageing' | 'stale'; ageMin: number } | { band: 'unknown' };
export interface Window { kind: 'favourable' | 'pilot-review'; start: number; end: number /* last slot t + 1 h */; slotCount: number; reasons: Reason[] /* unique Caution reasons, by code+field */ }
export interface Assessment {
  rulesetVersion: typeof RULESET_VERSION; now: number; altitudeM: AltitudeM; profileId: string | null;
  freshness: Freshness; coverage: { complete: boolean; missing: number[] }; // relative to floorHour(now), D-012
  slots: SlotAssessment[]; // grid slots present in the forecast, ascending
  daylight: { filter: boolean; unavailableSlots: number[] }; // SR-DAY-003; [] when filter is off
  favourableWindows: Window[]; pilotReviewWindows: Window[];
  noFavourableWindow: boolean; // SRS-WIN-004; true also when only pilot-review windows exist (D-003)
}
// src/domain/drone/profiles.ts
export interface ManufacturerFact { label: string; value: string; sourceUrl: string; reviewed: string }
export interface UserLimits { sustainedWindMaxMps?: number; gustMaxMps?: number; minTempC?: number; maxTempC?: number }
export interface DroneProfile { id: string; manufacturer: 'DJI'; model: string; facts: ManufacturerFact[];
  waterResistance: 'None published'; userLimits: UserLimits }
export const BUILT_IN_PROFILES: readonly DroneProfile[]; // DJI Neo 2, DJI Mini 5 Pro — facts copied verbatim from DECISIONS D-010, userLimits {}
export function validateProfile(p: DroneProfile): { ok: true } | { ok: false; problems: string[] };
// src/domain/assessment/limits.ts
export interface EffectiveLimits { windCautionMps: number; windUnfavMps: number; gustCautionMps: number; gustUnfavMps: number;
  tempUnfavBelowC: number; tempFavFromC: number; tempFavToC: number; tempUnfavAboveC: number }
export const DEFAULT_LIMITS: EffectiveLimits; // 20/3.6, 30/3.6, 25/3.6, 35/3.6, -10, 5, 35, 40 — expressions, never rounded literals
export function effectiveLimits(u: UserLimits): EffectiveLimits; // AD-013
// src/domain/assessment/assess.ts
export function freshnessOf(retrievedAt: number, now: number): Freshness;
export function assessSlot(slot: HourlySlot, ctx: { altitudeM: AltitudeM; limits: EffectiveLimits; freshness: Freshness }): SlotAssessment;
export function assessForecast(f: Forecast, input: { now: number; altitudeM: AltitudeM; profile: DroneProfile | null; daylightFilter: boolean }): Assessment;
```

## Rules the tests pin (P02-A: slot level)

Bands use canonical values; operators exactly as SAFETY_RULES §3; never compare rounded values. A missing value is any `Reading` with `ok: false`.
1. **Wind (SR-WIND-001)** at `windSpeedMps[altitudeM]`: missing → `missing-critical` insufficient. `v < windCautionMps` fav; `< windUnfavMps` caution; else unfavourable (`wind`).
2. **Gust (SR-GUST-001, SR-ALT-001…004)**: always evaluate `windGusts10mMps` (field label "10 m surface gust") with the same pattern; missing → `missing-critical`. If `altitudeM !== 10` add a Caution reason `gust-unknown-at-altitude` (rule SR-ALT-003, field `windGusts[altitudeM]`). Never derive a gust at altitude.
3. **Precipitation (SR-RAIN-001, D-005)**: missing → `missing-critical`; `v < 0` → `missing-critical` (invalid); `v === 0` fav; `v > 0` unfavourable. No tolerance.
4. **Probability (SR-RAIN-002)**: missing → `unavailable-optional` info only; `< 20` fav; `< 60` caution; else unfavourable.
5. **Temperature (SR-TEMP-001)**: missing → `missing-critical`; `v < tempUnfavBelowC` or `v > tempUnfavAboveC` unfavourable; `tempFavFromC <= v <= tempFavToC` fav; otherwise caution.
6. **Visibility (SR-VIS-001)** in metres: missing → `unavailable-optional`; `< 2000` unfavourable; `< 5000` caution; else fav.
7. **Weather code (SR-STORM-002, D-007)**: missing → `missing-critical`; 95/96/99 → unfavourable `thunderstorm`; not an integer in the D-007 table → insufficient `weather-code-unknown` with `value` = raw code; otherwise no reason (precipitation/fog codes are informational).
8. **Freshness (SR-DATA-004, D-004, AD-014)**: `age = now - retrievedAt`; `age < 0` → unknown; `≤ 30·60 000` recent; `≤ 120·60 000` ageing (Caution `forecast-ageing`, `value` = `Math.floor(age / 60 000)`); else stale (Insufficient `forecast-stale`, same value). Unknown → Insufficient `freshness-unknown`.
9. **Combine**: slot status = the highest `PRECEDENCE` among contributed reasons (fav if none). All non-favourable reasons are kept (SR-DATA-002: a known Unfavourable is shown even when another input is missing; F-003). Reason order: check order 1→8, then the profile reason (rule 10). `rule` per code: wind SR-WIND-001; gust-10m SR-GUST-001; gust-unknown-at-altitude SR-ALT-003; precipitation SR-RAIN-001; precipitation-probability SR-RAIN-002; temperature SR-TEMP-001; visibility SR-VIS-001; thunderstorm and weather-code-unknown SR-STORM-002; missing-critical SR-DATA-001; forecast-ageing, forecast-stale, freshness-unknown SR-DATA-004; no-profile SRS-DRN-006; profile-invalid SR-DATA-006. `field` = the normalized field compared (`windSpeedMps[<h>]`, `windGusts10mMps`, `windGusts[<h>]` for the unknown-gust reason, `precipitationMm`, `precipitationProbabilityPct`, `temperatureC`, `visibilityM`, `weatherCode`, `retrievedAt` for freshness, `profile` for profile reasons).

## Rules the tests pin (P02-B: forecast level)

10. **Profile (SRS-DRN-006, SR-DATA-006, SR-DATA-002)**: with `profile === null` or an invalid profile, weather is still assessed against `DEFAULT_LIMITS` (invalid user limits are never used), and each slot gets one extra Insufficient reason, `no-profile` or `profile-invalid`. Precedence then applies: a known Unfavourable stays Unfavourable; no slot can be Favourable or Caution without a valid profile. Windows are computed from the resulting statuses (so there are none).
11. **Coverage (D-012)** relative to `floorHour(now)`: grid `floorHour(now) + k h`, k = 0…72; `slots` = forecast hourly slots on that grid, ascending; earlier slots (expired or before the grid) and later slots are ignored; `missing` = grid epochs with no slot; `complete = missing.length === 0`.
12. **Windows (D-003, D-009, SR-WIN-001/002)**: consecutive means `next.time - prev.time === 3 600 000`. With the daylight filter on, a slot is a candidate only if in daylight (AD-015); an absent, empty or invalid `Forecast.timezone` makes daylight unavailable for every slot (all reported in `unavailableSlots`, none a candidate), independent of formatter behaviour. Window `reasons`: Caution reasons of its slots, deduplicated by `code + field` keeping the first occurrence (earliest slot), in order of first occurrence. Favourable windows and Pilot-review windows per AD-016, each ≥ 2 slots. Freshness stale/unknown → no windows of either kind (slots are already Insufficient/Unfavourable; assert it). `noFavourableWindow = favourableWindows.length === 0`.
13. **Determinism (SRS-ASM-007)**: `assessForecast` is pure; two calls with deep-equal inputs give deep-equal outputs.

## Packets

### P02-A — Profiles, limits, slot assessment (TDD)
Files (new): `src/domain/assessment/{types,limits,assess}.ts`, `src/domain/drone/profiles.ts`, colocated tests `limits.test.ts`, `assess-slot.test.ts`, `profiles.test.ts`, test helper `src/domain/assessment/__fixtures__/slot.ts` exporting `favourableSlot(time)` (every field ok: wind 2 m/s at all heights, gust 3 m/s, precip 0, prob 0, temp 15, vis 20000, code 1, humidity 80, dew 10, cloud 50, apparent 14) and `withField(slot, path, reading)`.
Tests (one `it` per bullet; ★ = critical per D-015):
- DSF-TC-SAFETY-WIND-001 ★: `20/3.6 - 1e-9` fav, `20/3.6` caution, `30/3.6 - 1e-9` caution, `30/3.6` unfav, at 10/80/120 m; SR-UNIT-001: the m/s values equal to 19.9, 20, 30 km/h classify as fav/caution/unfav.
- DSF-TC-SAFETY-GUST-001 ★: `25/3.6 - 1e-9` fav, `25/3.6` caution, `35/3.6` unfav.
- DSF-TC-SAFETY-RAIN-001 ★: 0 → fav; 0.01 → unfav; code 61 with 0 mm → not unfav (D-005b); missing → insufficient (not 0); -0.1 → insufficient.
- DSF-TC-SAFETY-RAIN-002 ★: 19.9 fav, 20 caution, 59.9 caution, 60 unfav; missing → `unavailable-optional`, slot stays fav.
- DSF-TC-SAFETY-TEMP-001 ★: -10.0001 unfav, -10 caution, 4.9999 caution, 5 fav, 35 fav, 35.0001 caution, 40 caution, 40.0001 unfav.
- DSF-TC-SAFETY-VIS-001 ★: 1999.9 unfav, 2000 caution, 4999.9 caution, 5000 fav; missing → unavailable, slot fav.
- DSF-TC-SAFETY-STORM-001 ★ (unit part): 95, 96, 99 unfav; 4 → insufficient with value 4; 2.5 → insufficient; 45 with vis 20000 → fav.
- DSF-TC-SAFETY-ALT-001 ★: all-fav slot at 10 m → fav; at 80 and 120 → caution with `gust-unknown-at-altitude`; gust 10 m = 35/3.6 at 120 m → unfav; no reason has `field` `windGusts[80]` with a value.
- DSF-TC-SAFETY-DATA-001 ★: each critical field (wind at altitude, gust 10 m, precip, temp, code) missing → insufficient with `missing-critical` naming it; wind missing + precip 1 mm → unfav AND the `missing-critical` reason present; precedence table: {fav, caution, insufficient, unfav} combinations give the max.
- DSF-TC-FRESH-001 ★: age 30 min → recent (no reason); 30 min + 1 s → ageing, caution, value 30; 120 min → ageing; 120 min + 1 s → stale, insufficient; stale + precip 1 mm → unfav with both reasons (AD-005); retrievedAt = now + 1 → unknown, insufficient.
- DSF-TC-PROFILE-002 ★ (unit): both built-ins valid with facts/URLs equal to D-010; invalid cases rejected: NaN wind, gust 0, wind 40/3.6 (relax), minTemp -11 (relax), maxTemp 41 (relax), minTemp 10 / maxTemp 5 (inverted).
- DSF-TC-PROFILE-001 ★ (unit part): profile facts and `userLimits` are separate fields; no fact is used by `effectiveLimits` (changing a fact string changes no limit).
- Limits (AD-013): `effectiveLimits({})` equals DEFAULT_LIMITS; `{ sustainedWindMaxMps: 15/3.6 }` → windUnfav 15/3.6 and windCaution 15/3.6; `{ minTempC: 0 }` → unfav below 0, fav from 5; `{ maxTempC: 30 }` → fav to 30, unfav above 30.
- DSF-TC-ASM-001 (unit): every non-fav reason carries `code`, `status`, `rule`, and `value` where a value was compared.
Gate: `npm run typecheck && npm run lint && npm run format && npm test && npm run build`, each exit 0. Domain lint guard must stay green (no clock/network in `src/domain`).
Evidence: one record per ★ test ID above (`TEST_EVIDENCE/<date>_<id>_1.md`), RTM status update, STATUS handoff row.
Commit: `feat(P02-A): slot assessment rules and profiles (SR-WIND/GUST/RAIN/TEMP/VIS/STORM/ALT/DATA, D-004..D-008)`.

### P02-B — Forecast assessment, coverage, windows, daylight (TDD)
Files: edit `src/domain/assessment/assess.ts` (add `assessForecast`; `freshnessOf`/`assessSlot` unchanged); new `src/domain/assessment/windows.ts` (`findWindows`, `daylightOf`), tests `assess-forecast.test.ts`, `windows.test.ts`. Forecast fixtures are built in-test from the P01 Cork fixture via `parseForecast` (no new JSON).
Tests:
- DSF-TC-FCT-001 (unit part): `now` on the hour and at :17 → grid start `floorHour(now)`; slot one hour before the grid ignored; slot at +73 h ignored; one grid slot removed → `missing` = [that epoch], `complete` false; DST-week fixture complete.
- DSF-TC-WINDOW-001 ★: windows never include a slot before the grid, never bridge a missing slot (gap), never include Insufficient or Unfavourable slots; stale freshness → zero windows.
- DSF-TC-WINDOW-002 ★: at 10 m, 2 consecutive fav → one Favourable window with start/end/kind; 1 fav → none; at 120 m same data → zero Favourable, one Pilot-review window with `gust-unknown-at-altitude` reason, `noFavourableWindow` true; F F C F F at 10 m → two Favourable windows + one Pilot-review window spanning all 5 (AD-016).
- DSF-TC-DAY-001 ★ (unit part): filter on → night slots excluded from windows; off → same slot statuses, more candidates (statuses deep-equal between on/off), `unavailableSlots` []; `daily: []` with filter on → every slot in `unavailableSlots`, no windows, statuses unchanged; timezone `'Not/AZone'` → every slot unavailable; one day's `sunrise` `{ ok: false, reason: 'null' }` → only that local date's slots unavailable; **six affected-input cases, each with the filter ON** — (a) timezone absent, (b) timezone invalid (`''` and `'Not/AZone'`), (c) sunrise absent, (d) sunrise invalid (malformed/unparseable), (e) sunset absent, (f) sunset invalid — in every case the affected slots appear in `unavailableSlots` and are not window candidates (no window includes them); for (c)–(f) only the affected local date's slots are affected; the same six inputs with the filter OFF → slot statuses deep-equal to the filter-on run, `unavailableSlots` `[]`, nothing omitted; each of the six cases also includes a control slot/window on a local date NOT affected by the input under test (valid timezone, sunrise and sunset) that is otherwise favourable: it must NOT appear in `unavailableSlots` and must remain an eligible window candidate (for (a)–(b) the control is the same input with a valid timezone, run alongside); slot 07:00–08:00 with sunrise 07:24 → night, not unavailable (AD-015).
- DSF-TC-PROFILE-003 (unit): tightening `sustainedWindMaxMps` below a slot's wind turns it unfav and removes it from windows.
- DSF-TC-PROFILE-004 ★: `profile: null` → every otherwise-fav slot insufficient with `no-profile`, zero windows, `noFavourableWindow` true; `profile: null` + precip 1 mm → that slot unfav with both reasons; invalid profile (`gustMaxMps: 0`, invalid because AD-013 rejects wind/gust limits ≤ 0; control case: a valid limit that tightens the default rather than relaxing it, `gustMaxMps: 5/3.6`, with a burst slot whose gust is below that limit, must apply and must NOT yield `profile-invalid`) → `profile-invalid`, and its limits are not applied (a slot with gust 3 m/s is not unfav).
- DSF-TC-ASM-002: two calls deep-equal. DSF-TC-ASM-004: `rulesetVersion === 'DSF-SAR-001 v1.1'` and equals SAFETY_RULES header version (test reads nothing from disk; review check).
Gate: as P02-A. Evidence for each ★, RTM, STATUS.
Commit: `feat(P02-B): forecast assessment, coverage, windows and daylight filter (D-003, D-009, D-012, SR-WIN, SR-DAY)`.

## Exit gate (Phase 02)
All ★ tests above Pass with evidence; verifier (Anthropic) wrote/reviewed the §9 boundary tests independently and ran the full suite; Hermes review file `reviews/p02-*.md`; delegated sign-off in STATUS + Discord.

## Deferred
UI copy for reasons, windows, "Select a drone profile", 180 m label, guidance line → Phase 03 (component halves of ASM-001/003, WINDOW-002, DAY-001, PROFILE-001/002, WND-003, FCT-004). Profile limit editing UI and preference persistence (SRS-DAT-006/007, LocalStorage) → Phase 03.
