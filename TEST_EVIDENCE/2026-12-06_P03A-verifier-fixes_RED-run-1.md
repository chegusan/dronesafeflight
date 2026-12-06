Test ID / version: P03-A verifier regression RED run 1
Linked IDs (SRS / SR / DS / AT): DSF-TC-LOC-001, DSF-TC-LOC-003, DSF-TC-WEA-001
Date-time (UTC): 2026-12-06 09:44 UTC
Commit / build: Reproduced against commit 2c514c0; regression tests authored before implementation
Level and procedure: Focused Playwright tests for cross-place fetch failure and geolocation success
Environment (OS, Node, browser + versions, device): Linux, Node 26, Playwright Chromium 159
Fixture or request details: All final-run routes use local P01 fixtures; the regression added place Cork, Georgia after Cork, Ireland succeeded
Expected: no data from the earlier place appears under the newly selected place; successful geolocation selects coordinates and starts a forecast request
Actual: Cross-place test failed on the assertion that old `0.0 °C` must be absent (it remained visible after HTTP 500). Geolocation success assertion also failed against prior behavior, which reported unavailable instead of selecting the returned coordinates. Initial harness iteration required making the stub descriptors configurable; no weakened assertions.
Result: Fail
Defect ID: Independent verifier BLOCKING-1/2 and geolocation success behavior
Implementer (harness / vendor / model): Polly / OpenAI / GPT-6
Verifier (harness / vendor / model): claude_code / Anthropic (reported blockers)
