# Journal — The Customers screen and Edit Customer Details

**Date**: 2026-12-11
**Task**: Add contract 2026-12-11 (e) and tests for the Customers screen and Edit Customer Details under Billed To
**Branch**: feat/customer-address-book-and-dedup
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

A manager or viewer can now open a Customers screen, a manager can change a customer's details there or inside an order, and an account admin
cannot reach it. The contract entry came from the development session as a written specification; it is now section 5.2e and a changelog
entry in `docs/contract/`. 19 new tests (13 sanity, 6 integration) pass against the paired application branch. Billed To (`billed-name`,
`billed-phone`) is unchanged, so no existing test needed changing.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-11 (e): new section 5.2e, changelog entry, pointers in the Home and first-screen rows | The contract entry for the paired change |
| `tests/002_sanity/customers/customers_screen.spec.ts` | New (13 tests): seed list, search, the form, Close, a real save, nothing changed, three refusals, a duplicate, viewer, admin | The Customers screen |
| `tests/003_integration/customers/customers_edit-details-in-order.spec.ts` | New (6 tests): offered or not, the dialog, Escape, Close, saving keeps the rest of the order | Edit Customer Details |
| `screenplay/ui/locators/customers.ts`, `order-sheet.ts` | `CustomersLocators`, `CustomerFormLocators` (the form is looked for in the screen's editor or in the dialog), `CustomerDialogLocators`; `order-edit`, `order-done` | The same `customer-form` ids repeat in two places |
| `screenplay/tasks/customers/*`, `tasks/orders/*` | Open, search, edit, fill, save and close; `MakeACustomer`; `StartANewOrder`, `TypeTheBilledTo`, `OpenTheOrderForEditing`, `ChangeTheOrder` | |
| `screenplay/questions/customers/*` | `TheCustomers`, `TheCustomerForm`, `TheOrderSheetCustomer` | |
| `screenplay/checks/CheckElement.ts`, `support/words.ts` | `hasValue`, `isFocused`; `exactly()` | Boxes hold values, not text; the focus goes back to a button |
| `screenplay/fixtures/test-fixtures.ts` | `admin` actor on the worker's admin page | The admin can be set up once per run, so one test uses it |

Contract items used: `home-customers`, `centre-customers`, `screen-customers`, `customers-search`, `customers-list`, `customers-item` and its
name, phone, code and address, `customers-none`, `customers-edit`, `customers-editor`, `customers-flash`, `customers-view-only`,
`customer-form` and its boxes, `customer-helper`, `customer-problem`, `customer-save`, `customer-close`, `billed-edit-customer`,
`customer-edit-dialog`, `customer-edit-title`, `billed-name`, `billed-phone`, `order-edit`, `order-address`, `order-line-0-description`.

## Findings

- **The first run found the app build stale.** The harness served a build without `home-customers` or `centre-customers`; the application checkout already
  had the commits. After a rebuild of the application (build output only) the new screens were there. A run against the wrong build looks like a
  missing button, not an old version: worth a line in the contract ("how a run is started") if it happens again.
- **A customer made by typing a name into an order is a "Person’s name"**, not a company; the seed customers are companies. The contract text says
  "Company name holds the stored name" for the seeds only, which holds.
- **Extra ids seen live and not in the contract:** `customers-search-clear` (the search box's clear button) and an "n orders" count on each row. Not used.
- Saving with no change returns to the list with "Nothing was changed."; the editor closes after Close, so a test can assert `customers-editor` is gone.

## Verification

| Run | Result |
|-----|--------|
| The two new specs, through the harness, against the paired application branch (rebuilt) | 19 passed, 0 failed |
| Full suite, same | 225 passed, 0 failed, 2 skipped (227 tests), 13.3 min |
| `npm run typecheck`, `npm run check`, `sh scripts/check-public.sh` | All pass (227 tests listed) |

## Not covered, and why

- "The details could not be saved. Please try again.": the contract gives no way to make a save fail.
- "Showing the first 200 customers": needs 200 customers. `customers-loading`, `customers-problem`, `customers-try-again`, `customers-none` on an empty list.
- A press outside the dialog, and Edit Customer Details absent on a locked order (needs a locked order).
- The test that Edit Customer Details is absent for a customer only just typed asserts an absence, so it passes before the sheet reacts: it shows the
  button is not there, not that it was withdrawn.
- The pick-first Billed To search, "Add New Customer", duplicate warnings on adding, and the DO-move prompt: not in this contract entry yet.

## Next steps

- Merge the application change first, then this branch straight after.
- When the contract has the pick-first Billed To flow, `FillOrderSheet` (which types `billed-name` and `billed-phone`) is the one place to change.
