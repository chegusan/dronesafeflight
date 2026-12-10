# AGENTS.md — DroneSafeFlight execution instructions

These instructions apply to every coding agent working in this repository, whatever the harness (Hermes, Omnigent or another) and whatever the model vendor (Anthropic, OpenAI, Google). `CLAUDE.md` and `GEMINI.md` point here. If a harness-specific file disagrees with this one, this file wins.

## 1. What this project is

DroneSafeFlight: a frontend-only React + TypeScript + Vite web app that shows Open-Meteo weather for a location and a conservative, rule-based meteorological assessment for recreational drone flights. It is **decision support only**. It never claims a flight is safe, approved or legal.

## 2. Read before doing anything (every session, in this order)

1. `STATUS.md`: current phase, what is done, blockers, last handoff. **Start here.**
2. `DECISIONS.md`: owner decisions. These override the proposed documents.
3. `SRS.md`, `SysRS.md`, `URS.md`: approved requirements (v1.0).
4. `IMPLEMENTATION_PLAN.md`: the phase card for the current phase only.
5. `SAFETY_RULES.md`, `DATA_SOURCES.md`, `ARCHITECTURE.md`, `TECH_STACK.md`, `TEST_STRATEGY.md`, `TRACEABILITY_MATRIX.md`: as the phase card requires.

Source precedence is listed at the top of `DECISIONS.md`.

## 3. Hard rules

1. **One phase at a time.** Work only on the phase `STATUS.md` marks *Authorized*. At its exit gate, stop and wait for the owner's sign-off, recorded in `STATUS.md`.
2. **No invented identifiers.** Never create, rename or renumber UR/SYS/SRS/AT/SR/DS IDs. New test cases use the next free `DSF-TC-<AREA>-NNN` and must be added to `TRACEABILITY_MATRIX.md` in the same change.
3. **No scope changes.** No backend, proxy, accounts, extra provider, paid/AI service, public hosting or FUTURE feature. If you think one is needed, write it in `STATUS.md` under Blockers and stop.
4. **No silent policy.** If a rule is ambiguous or missing, do not pick an answer. Record the question in `STATUS.md` (Blockers) and stop work on the affected behaviour.
5. **Never mark a test Pass without running it.** Status vocabulary: Not Run / Pass / Fail / Blocked / N/A (with reason). Keep failed-run evidence; never overwrite it.
6. **Do not edit approved documents** (`URS.md`, `SysRS.md`, `SRS.md`, `TECH_STACK.md`, `DECISIONS.md`) unless the owner's instruction in `STATUS.md` explicitly tells you to.
7. **No unreviewed public exposure.** The only approved public surface is the static Vercel deployment of D-017 (prebuilt output only, hardened headers, no analytics). Never open router or firewall ports, bind anything on the owner's server to a public interface, or enable `tailscale funnel`. Any other public exposure needs a new owner decision.
8. **No secrets** in code, the bundle, LocalStorage, logs or evidence. No precise personal locations in fixtures or evidence: use public landmarks.

## 4. Safety invariants (must hold in all code and UI text)

- Missing, null, malformed or stale critical data never yields Favourable (D-006, SR-DATA-*).
- A known Unfavourable condition is never hidden by missing data or by other favourable values.
- Gusts are only used at the height the provider supplies (10 m). Never interpolate, extrapolate or scale wind or gusts (D-002, SR-ALT-*).
- Above 10 m, slots are at least Caution. Such windows are "Pilot-review windows", never Favourable (D-003).
- Any precipitation > 0 mm is Unfavourable for profiles without an official water-resistance rating (D-005).
- Wind comparisons use canonical m/s with full precision. Display rounding never feeds a rule.
- UI text never uses "safe", "approved", "cleared", "authorised", "legal" or "waterproof" about a flight, window or aircraft. Show "Meteorological guidance only — airspace restrictions not verified" with every assessment.
- Manufacturer figures are reference facts, never limits (D-008).
- The domain layer (`src/domain/`) has no React, browser, network, clock or storage access. Pass time in as an argument.

## 5. Cross-vendor verification

- The agent that implements a change must not be the only agent that verifies it.
- For **Phase 01 (data adapter)** and **Phase 02 (assessment rules)**, a model from a **different vendor** than the implementer runs the verification. The verifier:
  1. reads the rule documents and `DECISIONS.md` *before* reading the implementation;
  2. writes or reviews the boundary tests from `SAFETY_RULES.md` §9 independently;
  3. runs the full suite and records results;
  4. reports disagreements in `STATUS.md` rather than fixing the implementation silently.
- Record implementer and verifier (harness + vendor + model) in the evidence record.

## 6. Every change: definition of done

- [ ] Linked requirement and test IDs named in the commit message, e.g. `SRS-WIN-002, DSF-TC-WINDOW-002`.
- [ ] `npm run typecheck`, `npm run lint`, `npm test` pass; `npm run build` passes when the phase requires it.
- [ ] Linked tests run, plus all previously passing tests (regression).
- [ ] Evidence record added under `TEST_EVIDENCE/` (format in §7).
- [ ] `TRACEABILITY_MATRIX.md` statuses updated in both directions.
- [ ] `STATUS.md` handoff entry appended (format in `STATUS.md`).

## 7. Evidence record format

File `TEST_EVIDENCE/<YYYY-MM-DD>_<test-id>_<run-n>.md`:

```
Test ID / version:
Linked IDs (SRS / SR / DS / AT):
Date-time (UTC):
Commit / build:
Level and procedure:
Environment (OS, Node, browser + versions, device):
Fixture or request details:
Expected:
Actual:
Result: Pass | Fail | Blocked | N/A
Defect ID:
Implementer (harness / vendor / model):
Verifier (harness / vendor / model):
```

## 8. Repository conventions

- Node.js LTS (exact version pinned in Phase 00, recorded in `STATUS.md`), npm.
- Module layout per `ARCHITECTURE.md` §4. Only create a directory when behaviour needs it.
- Fixtures live in `src/**/__fixtures__/`. They are fixed and reviewable; never use live API responses in unit tests.
- Commits are small and single-purpose. No force-push to `main`.

## 9. When blocked

Write in `STATUS.md` → Blockers: what you were doing, what is unclear, which IDs are affected, options you see (without choosing one), and what you need from the owner. Then stop. Do not work around a blocker.


## 8. Reconciliation verification and authorization state

For documentation-only changes, verify source precedence, unchanged approved identifiers, cross-document references, revision/status labels, and RTM links. Do not claim software tests ran. For software changes, run the applicable automated tests, static checks and regression suite, and report evidence. The approved F-001–F-008 interpretations are recorded in `DECISIONS.md` v1.4; proposed supporting-document revisions are not approved until owner sign-off. Their approval does not authorize product implementation. Phase 01 requires separate recorded authorization after Phase 00 sign-off.
