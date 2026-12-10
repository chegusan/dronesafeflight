# DroneSafeFlight Decision Log

**Document ID:** DSF-DEC-001  
**Version:** 1.4  
**Status:** Approved by product owner (Agus), 2026-12-05  
**Revision 1.1 (2026-12-05):** D-005b withdrawn; second profile confirmed as DJI Mini 5 Pro (O-002); 72-hour coverage approved as D-012 (O-001); O-003 closed.  
**Revision 1.2 (2026-12-05):** D-013 supported platforms (O-006); D-014 private host (O-007).  
**Revision 1.3 (2026-12-05):** D-014 corrected (Ubuntu Server machine, not a laptop); D-015 critical tests (O-004).  
**Revision 1.5 (2026-12-08):** D-016 map tiles; D-017 public deployment on Vercel (supersedes D-014 hosting and AGENTS rule 7 as written).  
**Purpose:** Single controlling record of owner decisions. Where a proposed document (`ARCHITECTURE.md`, `DATA_SOURCES.md`, `SAFETY_RULES.md`, `TEST_STRATEGY.md`, `TRACEABILITY_MATRIX.md`, `IMPLEMENTATION_PLAN.md`) conflicts with this log, this log wins until that document is amended to match.

## Source precedence

1. `URS.md` FW-URS-001 v1.0 (Approved)
2. `SysRS.md` FW-SYSRS-001 v1.0 (Approved)
3. `SRS.md` FW-SRS-001 v1.0 (Approved)
4. `DECISIONS.md` DSF-DEC-001 (this document)
5. `TECH_STACK.md` v1.0 (Approved)
6. Proposed documents: `SAFETY_RULES.md`, `DATA_SOURCES.md`, `ARCHITECTURE.md`, `TEST_STRATEGY.md`, `TRACEABILITY_MATRIX.md`, `IMPLEMENTATION_PLAN.md`

If a lower source conflicts with a higher one, stop and record the conflict in `STATUS.md`. Do not silently edit either.

Requirement IDs keep the `FW-` / `UR-` / `SYS-` / `SRS-` / `AT-` prefixes from the FlightWeather era. The product is called DroneSafeFlight. Never renumber.

## Decisions

### D-001 — Requirements baseline and priority convention
- URS, SysRS and SRS are approved as v1.0 (2026-12-05). Requirement text and IDs are unchanged.
- SRS priority: **shall = MUST**, **should = SHOULD**, §5 = FUTURE. SHOULD items: SRS-DAT-006, SRS-DAT-007, SRS-NF-008.
- **Affects:** URS.md, SysRS.md, SRS.md (done in this change), TRACEABILITY_MATRIX.md (done).

### D-002 — Supported wind heights; no interpolation
- Only provider-supplied heights are offered: 10, 80, 120 and 180 m above ground. Wind speed, direction and gusts are never interpolated, extrapolated or scaled.
- SRS-WND-004 / AT-019 (label interpolated values as estimates) are **Not Applicable** while no interpolation exists. If interpolation is ever added, they become active again.
- 180 m is shown for information only, labelled as above the 120 m EU Open-category height limit. It is **not selectable as an assessment altitude** (SRS-WND-008, SYS-SAF-007). Assessment altitudes: 10, 80, 120 m.
- **Affects:** DATA_SOURCES §4, SAFETY_RULES §4, TEST_STRATEGY, RTM.

### D-003 — Flight windows above 10 m (altitude-gust Caution)
- SR-ALT-003 stands: above 10 m, gusts at the selected height are unknown, so every slot is at least **Caution**.
- Two window types:
  - **Favourable window:** consecutive slots, all Favourable.
  - **Pilot-review window:** consecutive slots, each Favourable or Caution, at least one Caution, and none Unfavourable or Insufficient data. Every Caution reason is listed (e.g. "Gusts at 120 m unknown — only 10 m surface gust available").
- A pilot-review window is never labelled favourable, safe or approved. When only pilot-review windows exist, the SRS-WIN-004 "no favourable window identified" message is also shown.
- SRS-WIN-002 / AT-012 (favourable windows) is verified at the 10 m assessment altitude, where the gust is known.
- **Affects:** SAFETY_RULES §6 and open issues 3/9, RTM.

### D-004 — Ageing data
- Retrieval age > 30 min and ≤ 120 min (Ageing) imposes **at least Caution**, with reason "Forecast retrieved N min ago".
- Age ≤ 30 min (Recent): no effect.
- Age > 120 min (Stale): data is not "recent enough", so slots cannot be Favourable or Caution. They are **Insufficient data (stale)**, and no window of either type is produced. (This follows from existing SR-DATA-004 and the SAFETY_RULES §2 definitions; it is not a new rule.)
- **Affects:** SAFETY_RULES §5 and open issue 2, DATA_SOURCES §6, ARCHITECTURE §6 (freshness no longer unset).

### D-005 — Precipitation and water resistance
- Owner's rationale: flying in drizzle can damage a drone, and drizzle can turn into rain.
- Any valid forecast precipitation amount **> 0 mm** is **Unfavourable** for every profile whose official manufacturer source publishes **no water-resistance (IP) rating**.
- For a profile with an official IP water-resistance rating, precipitation handling is **out of MVP scope**. Until a rule is separately approved, the > 0 mm rule still applies to it.
- Both MVP profiles (D-010) have no published rating, so the > 0 mm rule applies to both.
- The precipitation-probability bands (SR-RAIN-002) are unchanged.
- **D-005b — withdrawn by owner 2026-12-05.** Precipitation weather codes do **not** make a slot Unfavourable on their own. The hourly precipitation **amount** governs: 0 mm passes the rain-amount check; > 0 mm is Unfavourable. Precipitation codes (51–57, 61–67, 71–77, 80–86) are shown as information.
- **Affects:** SAFETY_RULES §3, §7, §8, open issue 7; DATA_SOURCES §5 (`waterResistance` profile field).

### D-006 — Critical variables
- **Critical** (missing/invalid → Insufficient data for the slot): sustained wind at the selected assessment height, 10 m gust, precipitation amount, air temperature, weather code.
- **Evaluated when present, not critical:** precipitation probability, visibility. If missing, show "unavailable"; this does not by itself cause Insufficient data.
- **Informational only:** apparent temperature, humidity, dew point, cloud cover, wind direction.
- **Affects:** SAFETY_RULES open issue 6, DATA_SOURCES open issue 4, SRS-ASM-006 tests.

### D-007 — Thunderstorm and weather-code mapping
- WMO codes **95, 96, 99** = thunderstorm → **Unfavourable** (SR-STORM-002 mapping approved).
- A code outside the Open-Meteo WMO table (0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99) → **Insufficient data**, with the raw code shown.
- Precipitation codes 51–57, 61–67, 71–77 and 80–86 are informational (D-005b withdrawn); the precipitation amount rule governs.
- Fog codes 45 and 48 are informational. The visibility rule governs where visibility is available.
- **Affects:** SAFETY_RULES §7, open issue 4; unblocks DSF-TC-SAFETY-STORM-001.

### D-008 — Threshold configurability
- Effective limit = the **stricter** of the product default (SAFETY_RULES §3) and the active profile's user limit. Profiles may only tighten; relaxation is not supported in the MVP.
- Manufacturer figures (e.g. 12 m/s, 10.7 m/s wind resistance) are displayed as reference facts only. They are never used as assessment limits.
- **Affects:** SAFETY_RULES §3, §8, open issue 5; DATA_SOURCES §5; AT-011 is verified by tightening a limit.

### D-009 — Minimum window length
- A window (either type in D-003) must span **at least 2 consecutive hourly slots**. Shorter runs are shown per hour but not as windows.
- **Affects:** SAFETY_RULES §6, SRS open decision "minimum favourable-window duration".

### D-010 — MVP drone profiles
Two built-in profiles. More are added after MVP (SRS-FUT-001). No profile is pre-selected: until the user picks one, weather is shown and the assessment reads "Select a drone profile" (SRS-DRN-006).

| Profile | Manufacturer facts (reference only) | Official source | Water resistance | Status |
|---|---|---|---|---|
| DJI Neo 2 | Max wind speed resistance 10.7 m/s (Level 5); operating temperature −10 to 40 °C | https://www.dji.com/my/neo-2/specs (reviewed 2026-12-05) | None published | Verified |
| DJI Mini 5 Pro | Max wind speed resistance 12 m/s; operating temperature −10 to 40 °C; EU class C0 | https://www.dji.com/ca/mini-5-pro/specs (reviewed 2026-12-05) | None published | Verified (model confirmed by owner 2026-12-05) |

### D-011 — Persistence and offline
- No forecast persistence (IndexedDB/Dexie) in the MVP. No runtime service-worker caching of weather data.
- Service worker precaches the versioned app shell only. Offline with no data shows "Offline — no forecast available"; the shell is never presented as live weather.
- LocalStorage holds preferences only: last selected location, active profile, display units, daylight-filter setting (SRS-DAT-006/007). No location history.
- Within a session, a failed refresh keeps the last valid in-memory forecast, labelled with its retrieval time and age (SRS-DAT-005, DS-AC-008).
- **Affects:** TECH_STACK deferred items, ARCHITECTURE §7 / G6, IMPLEMENTATION_PLAN Phase 04 (reduced to shell + preferences).

### D-012 — 72-hour forecast coverage (approved O-001)
- Coverage = hourly slots whose start time *t* (UTC) satisfies `floorHour(now) ≤ t ≤ floorHour(now) + 72 h`: **73 hourly samples spanning 72 elapsed hours**, both endpoints included.
- `now` is the evaluation instant passed into the domain (never read from the clock inside `src/domain/`).
- A response missing any slot in that range is **incomplete coverage** (SRS-FCT-005); missing slots are never filled. Extra provider samples outside the range are ignored for assessment and windows.
- Slots whose hour has fully elapsed (`t + 1 h ≤ now`) are expired and never form windows (SR-WIN-001).
- **Affects:** DATA_SOURCES §3, ARCHITECTURE §6, SAFETY_RULES §6; unblocks DSF-TC-FCT-001 / AT-004.

### D-013 — Supported devices and browsers (SRS-NF-002, AT-014/015)
| Form factor | Device | Browsers |
|---|---|---|
| Android phone | Samsung Galaxy S26 Ultra | Chrome, Firefox, Edge |
| Android tablet | Xiaomi Pad 7 Pro | Chrome, Firefox, Edge |
| Desktop | Desktop/laptop (OS recorded at test time) | Chrome, Firefox, Edge |

- Current stable version of each browser at test time; exact versions and OS are recorded in the evidence. 9 combinations in total.
- The Pad 7 Pro is the tablet-width layout check for SRS-UI-001/006.
- Any other device or browser is unsupported (it may work, but it is not tested).

### D-014 — Private host
- The MVP is served from the owner's **home server running Ubuntu Server**, using Caddy + Tailscale Serve. It is **not** deployed to the owner's laptop.
- Remote access is via the tailnet only. **Forbidden:** opening router/firewall ports, binding the app to a public interface, `tailscale funnel`, or any other public exposure. Public deployment is FUTURE (SRS-FUT-012).
- Phase 06 note: Caddy and Tailscale installation/configuration on the server is done or approved by the owner. Agents propose commands; they do not change the server's network or firewall configuration on their own.

### D-015 — Critical tests (approved O-004)
- A test is **critical** if it verifies a SYS-SAF-* requirement or an SR-* safety rule, **plus** `DSF-TC-NF-001` (private access, no public ports), added by the owner as a guard against an agent exposing the app.
- That gives **24 critical tests**, marked ★ in `TRACEABILITY_MATRIX.md`. All must pass with recorded evidence before release (TEST_STRATEGY G3).

### D-016 — Map tiles (approved 2026-12-08)
- The Map card shows OpenStreetMap standard tiles via Leaflet, with the required "© OpenStreetMap contributors" attribution and a marker at the selected place. This is an approved second data provider (display only; it never feeds the assessment).
- Tile requests reveal the viewer's IP address and viewed area to the OpenStreetMap Foundation; this is disclosed in the privacy notice. Usage must respect the OSMF tile usage policy (low volume, attribution, valid Referer).
- **Affects:** TECH_STACK, DATA_SOURCES (informational provider), privacy notice, CSP.

### D-017 — Public deployment on Vercel (approved 2026-12-08)
- The MVP is deployed publicly as a static build on Vercel's default `*.vercel.app` domain, replacing the private Caddy + Tailscale host of D-014. Public deployment is no longer FUTURE for the static frontend; backend, accounts and analytics remain out of scope.
- Required before release: Phase 05 verification, privacy notice, cookie/storage notice, terms/disclaimer, attribution, security headers (CSP, HSTS, frame-ancestors none, nosniff, Referrer-Policy, Permissions-Policy), no analytics or tracking, no secrets, no personal or precise-location data in the bundle, and prebuilt-only upload (no source to the host).
- DSF-TC-NF-001 (private access, no public ports) becomes N/A; replaced by a public-hardening check (headers, CSP, no source maps, dependency audit).
- **Affects:** D-014 (superseded for hosting), AGENTS.md rule 7, TECH_STACK deployment direction, IMPLEMENTATION_PLAN Phase 06, TRACEABILITY_MATRIX.

## Previously agreed (carried forward)
- Conservative product-default thresholds (SAFETY_RULES §3).
- Unknown altitude gusts → at least Caution (SR-ALT-003).
- Daylight filter optional, on by default (SR-DAY-001).
- Stale after 120 minutes (SR-DATA-004).

## Open — not yet decided
| ID | Question | Recommendation | Blocks |
|---|---|---|---|
| O-001 | Closed → D-012 | — | — |
| O-002 | Closed → D-010 (DJI Mini 5 Pro) | — | — |
| O-003 | Closed → D-005b withdrawn | — | — |
| O-004 | Closed → D-015 | — | — |
| O-005 | Approve the six proposed DSF documents once Phase 00 amendments are applied (owner agreed to review, 2026-12-05) | — | Phase 01 entry |


## Approved reconciliation findings F-001–F-008 (2026-12-05)

- **F-001:** stale data produces Insufficient data/no windows; retain and display known adverse conditions with stale warning.
- **F-002:** 73 inclusive hourly samples span 72 elapsed intervals; exclude expired intervals; do not extend windows; separately verify requested horizon coverage.
- **F-003:** missing critical data produces Insufficient data unless a valid input establishes Unfavourable; report both.
- **F-004:** documentation changes require consistency/version/traceability checks; software changes require applicable automated tests, static checks and regression suite.
- **F-005:** five-second performance is recommended, not mandatory; record cold/warm, device, browser and network context.
- **F-006:** app shell only is cached; LocalStorage stores preferences only; weather responses are not persisted; offline reload says forecast unavailable; retain last valid forecast in memory for failed refreshes with age/provenance.
- **F-007:** preserve approved requirement/test IDs and version history; correct cross references and mark proposed revisions distinctly.
- **F-008:** Phase 05 authorizes private release-candidate deployment; Phase 06 verifies deployed artifact, HTTPS, private access and rollback; Phase 07 performs personal validation and acceptance.
