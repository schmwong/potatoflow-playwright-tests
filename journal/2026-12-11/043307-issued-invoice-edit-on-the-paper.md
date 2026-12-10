# Journal — Editing an issued invoice on the paper (desktop)

**Date**: 2026-12-11
**Task**: Add contract 2026-12-11 (d) and tests for changing an issued invoice on a desktop, where the items are now edited on the paper
**Branch**: fix/desktop-invoice-sheet-editor
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

Contract 2026-12-11 (d) moves the line controls of an issued invoice's edit screen out of `invoice-edit-panel` and onto the paper, and the
orders that can be put on under it (`invoice-edit-others`). A first audit found no existing test that drives this screen, so nothing needed
changing; this entry adds the first tests of it: five sanity tests, all passing against the paired application branch.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-11 (d): changelog entry, the "Edit invoice" row of 5.2a-3 (cross-referenced to 5.5), the "Changing an issued invoice" row of 5.5.1, and the 5.5.7 bullet | The contract entry for the paired change |
| `tests/002_sanity/invoice-edit/invoice_edit-on-the-paper.spec.ts` | New: items as boxes, panel without text boxes, orders to put on under the paper, amounts live, Cancel Edit | The moved layout |
| `screenplay/ui/locators/invoices.ts` | `IssuedInvoiceLocators`, `InvoiceEditLocators` (every item locator scoped to the n-th `invoice-edit-order`) | Item ids repeat in every order |
| `screenplay/tasks/invoices/*` | `MakeAnIssuedInvoice`, `EditTheInvoice`, `ChangeTheQuantity`, `NoteTheInvoiceFigures`, `CancelTheEdit` | |
| `screenplay/questions/invoices/TheInvoiceEdit.ts` | The questions above | Whole sums only: `$25.00` never passes for `$125.00` |
| `tests/002_sanity/invoice-edit/TEST_*.md`, inventory | Coverage plan and implementation note | |

Contract items used: `screen-invoice-edit`, `invoice-edit-order`, `invoice-edit-line`, `invoice-edit-description-<i>`, `-quantity-<i>`,
`-price-<i>`, `-amount-<i>`, `-remove-line-<i>`, `invoice-edit-add-line`, `invoice-edit-order-total`, `invoice-edit-untick`,
`invoice-edit-others`, `invoice-edit-other`, `invoice-edit-none-to-add`, `invoice-edit-panel`, `invoice-edit-issue`, `invoice-edit-cancel`,
`invoice-edit-summary`, `invoice-edit-summary-order`, `invoice-edit-total`, `invoice-edit`, `invoice-number`, `invoice-total`.

## Findings (contract gap, for the development session)

- **A contract run has no letterhead**, so the edit screen shows `invoice-edit-no-letterhead` in place of `invoice-paper`. The order blocks
  are in the screen itself, not inside `invoice-paper`, and `invoice-paper-total` does not exist there. The contract text says the blocks are
  "inside `invoice-paper`"; that holds only with a letterhead. The tests therefore scope to `screen-invoice-edit`, and the paper itself is not
  asserted. If the paper is to be tested, the contract should say how a run gets a letterhead (a route or a seed item).
- No seeded figures were used (`INV-001358`, `$313.10` are not in the small world): each test makes its own order of 2 × $12.50.

## Verification

| Run | Result |
|-----|--------|
| First run of the new spec | 5 failed: the locators looked inside `invoice-paper` (the finding above) |
| New spec, after scoping to the screen | 5 passed |
| Full suite, through the harness, against the paired application branch | 206 passed, 0 failed, 2 skipped (208 tests), 9.8 min |
| `npm run typecheck`, `npm run check`, `sh scripts/check-public.sh` | All pass (208 tests listed) |

## Next steps

- Not covered yet: Enter and Tab on the paper, Remove and Add another item, Take this order off, Put this order on, Issue on a real change,
  the window narrower than 1120 px, and the phone. Put-on and take-off need a second order for the same customer.
- Merge the application change first, then this branch straight after.
