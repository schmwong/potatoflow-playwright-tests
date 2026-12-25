# Journal — Discounts and surcharges on the invoice paper, in History and in the seven-year world

**Date**: 2026-12-25
**Task**: Sync contract 2026-12-25 (a) and add tests of the lines on the invoice paper and the PDF, their History sentences, the seeded invoices of the seven-year world and the printed delivery order
**Branch**: feat/do-discounts-and-surcharges-paper-history-seed
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a phone-sized window; the small contract world and the seven-year world (`E2E_SEED_WORLD=uat`)

## Summary

The contract is synced to 2026-12-25 (a) (new section 5.2l; the "not yet" notes in 5.2k are replaced). Twelve end-to-end tests were added to `tests/004_e2e/invoice-modifiers/`, and all 39 tests of the folder pass against the paired application branch (the 3 seeded-invoice tests on the seven-year world, the other 36 on the small world).

## Findings

- **Paper:** rows carry `data-kind`, a name (a percent in brackets, a fixed amount without), and an amount (a discount with a plain hyphen, a surcharge with no sign); a $0.00 line has no row; the paper total follows the lines and equals the screen's total, on a draft, an issued invoice and the phone print page.
- **Edit invoice:** the paper has no `invoice-paper-modifier` rows; the lines are the editable boxes inside the order, and only `invoice-paper-total` follows what is typed. The tests assert the total, not rows.
- **Printed delivery order:** no row and no trace of the words discount or surcharge or the line names, read on `customer-copy` (the locked order sheet carries the History, so it legitimately has the words).
- **History:** one "Changed (version n)" event with one detail for each line; a changed amount, a figure changed from amount to percent, and a rename (a removal and an addition) read as the contract says; the sheet does not say the order was edited after printing. The edit is written after Issue invoice is pressed, so a test waits for the issued invoice before it reads the History.
- **Seven-year world:** the three seeded invoices exist, but "the newest" of a state is not always the first card of the list (it is ordered by the dates of the orders); the finder opens, in list order, the cards of the state billed to a seeded customer and takes the first with a row on its paper. A draft's rows come in the order of its orders' dates, so the test compares them in any order. The small fixed world has none, and a world made before this change has none either.
- No test uses `test.slow()` to hide a defect (the specs that make orders keep the existing `test.slow()` for set-up) and no retry was added.

## Verification

| Run | Result |
|-----|--------|
| New paper spec (6), History spec (3), seven-year spec (3) | 6 passed; 3 passed (after one fix of the test: the edit is read after it is issued); 3 passed on the seven-year world |
| `tests/004_e2e/invoice-modifiers` (39) on the small world | 36 passed, 3 skipped (the seven-year ones) |
| Older specs that read a paper (`002_sanity/invoice-edit`, order-to-invoice, rebill-draft, snapshot-at-issue) | 20 passed |
| Typecheck, structure check (405 tests: smoke 10, sanity 122, integration 141, e2e 132), unit specs | pass; pass; 19 passed |

## Not covered, and why

- No full-suite run on this branch; only the targeted runs above.
- The bytes of a PDF file are not read: the paper is the page the PDF is made from.
- Other History wordings ("Discount removed", "Surcharge added" with dollars, "Surcharge changed") are proved below the browser.

## Next steps

- Seed the seven-year world freshly (`npm run e2e:serve:uat`) before running the seven-year spec.
- Merge the application change first, then this branch straight after; delete the branch on merge.
