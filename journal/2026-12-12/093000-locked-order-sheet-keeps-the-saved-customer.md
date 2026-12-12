# Journal — The locked order sheet keeps the saved customer

**Date**: 2026-12-12
**Task**: Sync contract entries 2026-12-11 (i) and (j) and add end-to-end tests that the locked order sheet of a wide window shows the names the order was saved with
**Branch**: fix/locked-order-sheet-keeps-saved-customer
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

The contract now carries entries (i) (the letterhead ids written out correctly) and (j) (the order sheet of a locked order is a paper too: Delivery To, Ordered By and
Billed To read the names the order was saved with; the Billed To phone is still the phone now). Two tests of the locked sheet were added. On the first build they could not
run, because an order written during the run never opened locked; the application change then fixed that, and both tests now pass with the 5 tests of 2026-12-11 (h).

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version (j); the letterhead id row lists every editor box and the two save messages; a bullet in 5.2e for the locked sheet; changelog entries (i) and (j), with how to reach a locked sheet; the wide-window gap noted under (h) marked settled | Sync with the contract of the application change |
| `tests/004_e2e/snapshot-at-issue/` | 2 tests added: the locked sheet keeps the old names after a rename; its Billed To phone is the new one | Cover (j) |
| `screenplay/tasks/papers/OpenTheLockedOrderSheet.ts`, `screenplay/questions/papers/TheLockedOrderSheet.ts`, `screenplay/ui/locators/papers.ts` | New task, question and locators | Read `sheet-delivery-to`, `ordered-by-name`, `sheet-billed`, `sheet-billed-phone` on `screen-order-locked` |

Contract items used: `screen-order-locked`, `sheet-delivery-to`, `ordered-by-name`, `sheet-billed`, `sheet-billed-phone`, `orders-billed`.

## Findings

- **On the first paired build a locked sheet was not reached by an order written in the run.** The order opened as the editable sheet (`screen-order`, `data-mode="edit"`) after
  its invoice was issued, after it was marked paid and after the order was voided, even after 3 minutes and a reload. The cause was in the application: an order that had
  been opened for changes earlier left its edit draft behind, and the draft was handed back in place of the locked sheet. The test setup opens every order it makes once,
  so it met the fault every time. The application was fixed and the contract entry (j) now says how a test reaches a locked sheet.
- The two tests were skipped (`test.fixme`) in the first push of this branch and run now.

## Verification

| Run | Result |
|-----|--------|
| Application rebuilt from the fixed paired branch (build output only) | Pass |
| Snapshot spec, through the harness | 7 passed |
| Full suite, same, first run | 246 passed, 8 failed, 2 skipped: one test of the order-to-invoice spec timed out in its setup, waiting for the saved order number after Submit, and the worker restart made the later tests of the run fail on the enrolment helper (ADMIN_EXISTS). That spec passed alone (4 of 4). Flake noted, not understood |
| Full suite, same, second run | 254 passed, 0 failed, 2 skipped (256 tests), 18.2 min |
| Typecheck, structure check, public-repo scan | Pass |

## Not covered, and why

- A second invoice issued after the edit; a Delivery To written by hand; papers made before the change; the order sheet's own printed copy (`toolbar-print`) on a wide window.
- The new tests were not run against an older application build, so that they fail without the change is not shown. The first run, on the build before the fix, did fail for the
  reason above.

## Next steps

- Merge the application change first, then this branch straight after.
