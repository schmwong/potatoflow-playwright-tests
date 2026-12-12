# Journal — Customers found by Pinyin, short codes from Pinyin, and the four-row type-ahead

**Date**: 2026-12-12
**Task**: Sync contract entry 2026-12-12 (a), check that the existing specs are not affected by the four-row type-ahead, and add end-to-end tests of Pinyin search and short codes
**Branch**: feat/pinyin-search-and-short-codes
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

The contract now has entry 2026-12-12 (a) and a new section 5.2g: the Billed To and Delivery To type-aheads hold at most four customers (Add New Customer is still the last row and is not counted), a
Latin word of two letters or more also finds a customer by the Pinyin of its Chinese names (type-ahead, Customers, orders and invoices), and a new customer's short code is made from its Latin
words, then its Pinyin initials, then a random `P` code. Nine end-to-end tests were added and pass. The 69 existing tests of the customer, picker, order and invoice specs pass without a change.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-12 (a); new section 5.2g; changelog entry | Sync with the contract of the application change (branch name only) |
| `tests/004_e2e/pinyin-search/` | 9 tests: Pinyin found in the type-ahead, Customers, orders and invoices (6); short codes `DHCT` and `TWR` (2); four rows when five match (1); plan and implementation notes | Cover 2026-12-12 (a) |
| `screenplay/tasks/` | `SearchTheBilledTo`, `SearchTheOrders`, `SearchTheInvoices` | Type words into the type-ahead and the two list searches |
| `screenplay/questions/`, `screenplay/ui/locators/`, `screenplay/support/data/customers.ts` | New checks (`listsTheCustomer`, `showsTheCodeOf`, `listsAnOrderOf`, `listsAnInvoiceOf`), the `orders-search` and `invoices-search` locators, `CustomerBuilder.called` | Read the rows, and make a customer with a Chinese name |

Contract items used: `billed-name`, `billed-name-option`, `billed-add-new`, `customers-search`, `customers-item-code`, `orders-search`, `invoices-search`, `orders-billed`, `invoices-party`.

## Findings

- The four-row cap and the new ranking did not change any existing test: the specs of Pick-first Billed To, Add New Customer, Edit Customer Details, Move this DO, the Customers screen, the order cards, the customer lock and the end-to-end folder all pass.
- Each Chinese name is used by one test only, so no short code is numbered and no name is a like name of another (the Add New Customer warning did not appear).

## Verification

| Run | Result |
|-----|--------|
| Application rebuilt from the paired branch (build output only; `npm run uat` was not running) | Pass |
| Existing customer, picker, order, invoice and end-to-end specs, through the harness | 69 passed |
| New specs, through the harness | 9 passed |
| Full suite, through the harness | 263 passed, 0 failed, 2 skipped (265 tests), 17.6 min |
| Typecheck, structure check, public-repo scan | Pass |

## Not covered, and why

- A single-character name (`WANG`) and the numbered clash (`DHCT2`); a Chinese word not finding a Latin name; the Delivery To type-ahead; polyphonic surnames (`zeng`); the order of the four rows. The tests look for one customer by name, so the ranking is only shown by the customer made last being among the four.
- The new tests were not run against an older application build, so that they fail without the change is not shown.

## Next steps

- Merge the application change first, then this branch straight after.
