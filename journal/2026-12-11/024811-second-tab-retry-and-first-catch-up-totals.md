# Journal — Second-tab Retry and the first catch-up totals

**Date**: 2026-12-11
**Task**: Add tests for the paired application change on `fix/db-worker-opfs-lock-and-zero-state`: a second tab recovers with Retry, and the first screen's totals never fall back during the first catch-up
**Branch**: fix/db-worker-opfs-lock-and-zero-state
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

The paired application change makes a second tab of a browser recover cleanly from the local-database lock, and keeps the first screen's
totals from showing 0 while the first catch-up runs. Two new browser tests cover what the contract already describes. A third,
why the second tab was refused (`data-reason="in-use"` and its words), is `test.fixme` until the contract has it.

An audit of the suite found no test that asserts the "check the connection" wording on a second tab, and no test that opens a second
tab at all (the worker's shared pages keep one tab per context on purpose). Nothing stale needed changing.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `tests/003_integration/local-database/local-database_second-tab-and-first-catch-up.spec.ts` | New: second-tab Retry, first catch-up totals, and the in-use test as `@pending` | The paired change |
| `screenplay/fixtures/test-fixtures.ts`, `enrolment.fixture.ts` | `freshBrowser`: a browser of the test's own, enrolled as the manager, with a second tab on request; closed at the end of the test | A second tab, a closed tab or a mid-sync walk must never touch a worker's shared page |
| `screenplay/abilities/BrowseTheWeb.ts` | `inANewTab()`, `closeThePage()`, and a number recorder over chosen test ids | The recorder catches every change of a total, not only the moments a test looks |
| `screenplay/interactions/RecordTheNumbers.ts`, `CloseTheTab.ts` | New interactions over those | |
| `screenplay/tasks/local-database/*` | `OpenTheAppWhileAnotherTabHasIt`, `PressRetryOnTheLoadingScreen`, `VisitTheOrdersAndComeBack` | |
| `screenplay/questions/local-database/*` | `TheLoadingScreen.gaveWayToThePicker()`, `TheFirstScreenTotals.neverFellBackAndSettled()` | |
| `tasks/navigation/PickTheProfile.ts`, `tasks/enrolment/EnrolDevice.ts` | Options to stop at the first screen without waiting for "Up to date" | To be on the first screen while the first catch-up runs |
| `ui/locators/enrolment.ts` | `LandingLocators.syncing`, `FIRST_SCREEN_TOTAL_IDS` | |

Contract items used: `startup-failed`, `startup-retry` (5.5 "Opening the app"), the OPFS lock (section 3), `screen-picker` (5.1),
`centre-total-orders`, `centre-total-invoices` (5.2b), `sync-status-text` "Syncing…" and "Up to date" (5.5 and changelog 2026-11-28),
`home-orders`, `screen-orders`, `orders-back`.

## Verification

| Run | Result |
|-----|--------|
| New spec only, through the harness, against the paired application branch | 2 passed, 0 failed, 1 skipped |
| Full suite, same | 199 passed, 0 failed, 3 skipped (202 tests), 7.4 min |
| `npm run typecheck`, `npm run check`, `sh scripts/check-public.sh` | All pass (202 tests listed) |

Timing notes:

- The catch-up test left the first screen while the sync line still read "Syncing…", even in the small world, so it did walk away
  mid catch-up. The test records which it was as an annotation.
- The second-tab test took about 13 s, and the catch-up test about 8 s, including the enrolment of their own browsers.
- The tests were not run against the application before the change, so it is not shown here that they would have failed there.

## Selector and contract gaps

- Not in the contract yet: which element carries `data-reason="in-use"`, the words shown, and how long the app tries by itself before it
  shows Retry. The in-use test waits for that entry; `OpenTheAppWhileAnotherTabHasIt` allows 60 s for the app to give up meanwhile.

## Next steps

- When the contract entry for `data-reason="in-use"` arrives, turn the `@pending` test into a real one on this branch.
- Optional: run the catch-up test on the seven-year world (`npm run e2e:serve:uat`), where the first catch-up is long.
- Merge the application change first, then this branch straight after.
