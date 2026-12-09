# Test inventory

**Last updated:** 2026-12-10  **Last run:** 2026-12-10, through the harness: 150 passed, 0 failed, 49 skipped (199 tests); unit specs 20 passed.

The skips are the signed-in browser tests (47, until `E2E_STORAGE_STATE_<PERSON>` names a state file) and the 2 `@pending` placeholders that wait for the
contract. A skip is never counted as a pass.

## Summary by tier

| Tier | Folder | HTTP (no browser) | Browser | Passed | Skipped | Failed |
|------|--------|-------------------|---------|--------|---------|--------|
| Unit | `tests/000_unit_test/` | 0 | 0 (no server) | 20 | 0 | 0 |
| Smoke | `tests/001_smoke/` | 1 | 9 | 6 | 4 | 0 |
| Sanity | `tests/002_sanity/` | 42 | 30 | 42 | 30 | 0 |
| Integration | `tests/003_integration/` | 102 | 11 | 102 | 11 | 0 |
| E2E | `tests/004_e2e/` | 0 | 4 | 0 | 4 | 0 |
| **Total (server runs)** | | **145** | **54** | **150** | **49** | **0** |

Browser smoke: 5 fresh-browser tests run in every contract run; 4 need a signed-in browser.

## Browser tests by module

| Module | Folder | Tests | Needs identity |
|--------|--------|-------|----------------|
| Fresh browser | `001_smoke/app` | 5 | no |
| Signed-in app | `001_smoke/app` | 4 | yes |
| Customer lock on ticks | `002_sanity/customer-lock` | 10 | yes |
| List cards and touch targets | `002_sanity/cards` | 7 | yes |
| Sticky headers and the Classic scrubber | `002_sanity/timeline` | 7 | yes |
| Account menu | `002_sanity/account-menu` | 6 | yes |
| View preferences | `003_integration/view-preferences` | 6 | yes |
| What each role sees | `003_integration/role-enforcement` | 3 | yes |
| Waiting for the contract (`@pending`, `test.fixme`) | `003_integration/pending` | 2 | yes |
| Order to invoice | `004_e2e/order-to-invoice` | 4 | yes |

Each sanity module has its `TEST_COVERAGE_PLAN.md` and `TEST_IMPLEMENTATION.md`.

## Pass-rate history

| Date | Passed | Failed | Skipped | Total | Notes |
|------|--------|--------|---------|-------|-------|
| 2026-12-10 | 150 | 0 | 49 | 199 | Screenplay in the spec code; HTTP specs rewritten; no signed-in browser identity |
