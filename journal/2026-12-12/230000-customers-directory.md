# Journal — The Customers directory: a page for each customer, + Add customer, A to Z and the rail

**Date**: 2026-12-12 (finished 2026-12-13)
**Task**: Sync contract entry 2026-12-12 (b), change the specs and the kit for the moved Edit button, and add end-to-end tests of the customer page, + Add customer and the A to Z sort and rail
**Branch**: feat/customers-directory-and-new-customer-dialog
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

The contract now has entry 2026-12-12 (b) and a new section 5.2h, with 5.2e and 5.2f updated. A press on a row of the Customers list opens the customer's page (`customer-details`), and `customers-edit` is on that page, no longer on each row. Close in the form returns to the page and Save returns to the list. A manager can add a customer straight from the screen with `customers-add`, with a person to ask for and other names; the list is A to Z or Z to A with a letter rail, a Chinese name filed under the first letter of its Pinyin. 14 end-to-end tests were added and pass.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-12 (b); section 5.2h; the Customers and Add New Customer tables updated; changelog entry | Sync with the contract of the application change (branch name only) |
| `tests/004_e2e/customers-directory/` | 14 tests in 3 specs, plan and implementation notes | Cover 2026-12-12 (b) |
| `screenplay/tasks/customers/EditTheCustomer.ts` | Opens the customer's page first, then presses Edit there | Edit moved off the row |
| `tests/002_sanity/customers/customers_screen.spec.ts`, `TheCustomers` | The list-level test now checks the rows have no Edit; Close also checks the page is back | Edit moved; Close now returns to the page |
| `tests/003_integration/add-new-customer/`, `TheNewCustomerDialog` | The dialog expects "Company name", "Person’s name (optional)" and "Other names (optional)" | The name box label changed (the id did not) |
| `screenplay/` tasks, questions, locators, `CheckText.inThisOrder` | New: open a customer's page, add from the Customers screen, sort, press a rail letter, Back to start; the page and order checks; the rail and page locators | Drive and read the new screens |
| `tests/004_e2e/pinyin-search/customers_find-by-pinyin.spec.ts` | The two type-ahead tests type `dahuachalou` and `dhfd` instead of `dahua` and `dh` | See Findings |

Contract items used: `customers-item`, `customers-item-name`, `customer-details` and its parts, `customers-edit`, `customers-editor`, `customers-add`, `customers-flash`, `customers-sort-az`, `customers-sort-za`, `customers-az`, `rail-entry`, `customers-group-head`, `customers-back-to-start`, `newcustomer-person`, `newcustomer-aliases`.

## Findings

- The only existing tests the change broke were the Add New Customer dialog words test (the label "Name") and, through `EditTheCustomer`, the tests that edit a customer; both were updated.
- The stops of the rail are visually hidden keyboard buttons (`rail-entry`): a click on them is refused as not visible, so a letter is pressed by giving the stop the focus and pressing Enter.
- A press on the rail in the same instant as a press on Z → A is lost (the list is reordered a moment before the button says it is pressed). `SortTheCustomers` waits for the pressed button before it returns. Worth a look by a development session if a person could trigger it.
- The type-ahead tests of 2026-12-12 (a) typed `dh`; a test customer's made-up code can contain those two letters, and a Latin name containing them is ranked before a customer found only by Pinyin, so with the four-row cap the customer was not shown (one full run). They now type the customer's whole Pinyin and its full initials.
- **A recurring setup timeout in unrelated tests.** Three of the five full runs of this branch had one or two tests time out while submitting a second order for a customer that already exists (the Given step of a test in the order-to-invoice, customer-lock or cards specs; the DO number never appeared in 15 s, and the sheet showed the order as typed with Submit still on screen and no refusal). When it is a test using the admin fixture, the worker restart then fails the later tests on the enrolment helper (ADMIN_EXISTS). It also happened on the previous branch. A throw-away loop of 25 such submits in a small run lost none. Not understood; a development session may know whether Submit can be lost when the page is redrawn.

## Verification

| Run | Result |
|-----|--------|
| Application rebuilt from the paired branch (build output only; `npm run uat` was not running) | Pass |
| Existing customer, picker and paper specs, through the harness | 46 passed, 8 failed (the dialog words test, which was then updated, and the 7 later tests that failed on the enrolment helper after it) |
| New specs and the dialog spec, after the fixes | 28 passed, then 23 passed with the pinyin specs |
| Full suite, runs 1 to 4 | Each had 1 to 2 real failures: the setup timeout above (runs 1, 2 and 4), the `dh` type-ahead test (run 3, fixed), and the later tests that failed on the enrolment helper |
| Full suite, run 5 | 277 passed, 0 failed, 2 skipped (279 tests), 21.6 min |
| Typecheck, structure check, public-repo scan | Pass |

## Not covered, and why

- The Invoices "A–Z Customer" sort and rail by Pinyin; the name label switching between "Company name" and "Person’s name"; `#` (digits and symbols) filed last; Z → A with a Chinese name; the search placeholder and the "N orders" line; 200 rows at a time; the phone layout.
- The new tests were not run against an older application build, so that they fail without the change is not shown.

## Next steps

- Merge the application change first, then this branch straight after.
- A development session could look at the lost Submit described under Findings.
