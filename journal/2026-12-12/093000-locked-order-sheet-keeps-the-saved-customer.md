# Journal — The locked order sheet keeps the saved customer

**Date**: 2026-12-12
**Task**: Sync contract entries 2026-12-11 (i) and (j) and add end-to-end tests that the locked order sheet of a wide window shows the names the order was saved with
**Branch**: fix/locked-order-sheet-keeps-saved-customer
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

The contract now carries entries (i) (the letterhead ids written out correctly) and (j) (the order sheet of a locked order is a paper too: Delivery To, Ordered By and
Billed To read the names the order was saved with; the Billed To phone is still the phone now). Two tests of the locked sheet were written, **but a locked sheet cannot be
reached for an order written during a run, so both are skipped** (`test.fixme`). The 5 tests of 2026-12-11 (h) still pass and the full suite is green apart from the skips.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version (j); the letterhead id row now lists every editor box and the two save messages; a bullet in 5.2e for the locked sheet; changelog entries (i) and (j); the wide-window gap noted under (h) marked settled | Sync with the contract of the application change |
| `tests/004_e2e/snapshot-at-issue/` | 2 tests added, both `test.fixme` | Cover (j) once a locked sheet can be reached |
| `screenplay/tasks/papers/OpenTheLockedOrderSheet.ts`, `screenplay/questions/papers/TheLockedOrderSheet.ts`, `screenplay/ui/locators/papers.ts` | New task, question and locators | Read `sheet-delivery-to`, `ordered-by-name`, `sheet-billed`, `sheet-billed-phone` on `screen-order-locked` |

Contract items used: `screen-order-locked`, `sheet-delivery-to`, `ordered-by-name`, `sheet-billed`, `sheet-billed-phone`, `orders-billed`, `orders-void`, `invoice-mark-paid`.

## Findings (for the development session)

- **A locked order sheet is not reached by an order written in the run.** Contract 3.5.3 and 3.5.4 say a billed, paid or voided order opens as `screen-order-locked` (with
  `order-lock-banner`, no Edit). On the paired build, an order made during the run opened as `screen-order` with `data-mode="edit"` and `order-edit`:
  after its invoice was issued (the card read `data-stage="billed"`), after that invoice was marked paid, and after the order was voided. It stayed so for 3 minutes and
  after a reload. A seeded billed order opened as `screen-order-locked`. A viewer's browser did not receive the new order within 2 minutes, so it was no way round.
  A seeded order cannot stand in: it was written before 2026-12-11 (h), so it kept no names, and the seed customers are never changed by a test.
  Either the contract or the build is wrong, or a locked sheet needs a step the contract does not say; the contract should say how a test reaches one.
- The letterhead's name box was already corrected locally in the previous change; entry (i) now says the same.

## Verification

| Run | Result |
|-----|--------|
| Application rebuilt from the paired branch (build output only) | Pass |
| Snapshot spec, first run, through the harness | The first locked-sheet test timed out waiting for the locked sheet (the two after it failed on a worker restart); the 4 earlier tests passed |
| Probes (throw-away, deleted) | A locked sheet was not reached after an issued invoice, a paid invoice, a voided order, a reload or 3 minutes |
| Full suite, same | 252 passed, 0 failed, 4 skipped (256 tests), 14.5 min |
| Typecheck, structure check | Pass (256 tests listed) |

## Not covered, and why

- The locked sheet itself (the two skipped tests), for the reason above.
- The sheet's own printed copy of a wide window (`toolbar-print`).
- The new tests were not run against an older application build, so that they fail without the change is not shown.

## Next steps

- The development session should say how a test reaches a locked sheet for an order it wrote, or fix the sheet; then change `test.fixme` to `test` in the two tests and run them.
- Merge the application change first, then this branch straight after.
