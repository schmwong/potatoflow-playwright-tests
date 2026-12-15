# Test inventory

**Last updated:** 2026-12-15  **Last run:** 2026-12-15, through the harness against the paired application branch
`feat/do-discounts-and-surcharges-invoice-review-ui`, contract 2026-12-14 (a): 387 passed, 18 failed, 13 skipped (418 tests); unit specs 19 passed.
The 52 new tests of discounts and surcharges pass when their four spec files are run on their own and passed 52 of 52 in one full run. In the last
full run 17 older tests and 1 new one failed, all for one of two reasons: the first press of **Submit order** on a second order for an existing
customer sometimes does nothing, and an enrolment of the admin browser is refused after an earlier test timed out (`ADMIN_EXISTS`). The same
tests pass when run alone. The failing set differs from run to run (16 in the first full run, 18 in the second and third), and the previous
full run, against the previous application branch, had 0 failures. This is reported to the user as a finding for the application session.

The signed-in browser tests run on browsers signed in through the run's enrolment helper. The 13 skips are the 2 `@pending` placeholders (not written yet) and 11 tests that run only in the seven-year world (`npm run e2e:serve:uat`; they check the seeded mastheads and the missing-masthead state, and are skipped in the small world, which has none). A skip is never counted as a pass.

## Summary by tier

| Tier | Folder | HTTP (no browser) | Browser | Passed | Skipped | Failed |
|------|--------|-------------------|---------|--------|---------|--------|
| Unit | `tests/000_unit_test/` | 0 | 0 (no server) | 19 | 0 | 0 |
| Smoke | `tests/001_smoke/` | 1 | 9 | 10 | 0 | 0 |
| Sanity | `tests/002_sanity/` | 42 | 80 | 114 | 5 | 3 |
| Integration | `tests/003_integration/` | 102 | 39 | 138 | 2 | 1 |
| E2E | `tests/004_e2e/` | 0 | 145 | 125 | 6 | 14 |
| **Total (server runs)** | | **145** | **273** | **387** | **13** | **18** |

Browser smoke: 5 fresh-browser tests and 4 signed-in tests.

## Browser tests by module

| Module | Folder | Tests | Needs identity |
|--------|--------|-------|----------------|
| Fresh browser | `001_smoke/app` | 5 | no |
| Signed-in app | `001_smoke/app` | 4 | yes |
| Customer lock on ticks | `002_sanity/customer-lock` | 10 | yes |
| List cards and touch targets | `002_sanity/cards` | 7 | yes |
| Sticky headers and the Classic scrubber | `002_sanity/timeline` | 7 | yes |
| Account menu | `002_sanity/account-menu` | 6 | yes |
| Editing an issued invoice on the paper | `002_sanity/invoice-edit` | 5 | yes |
| Customers screen | `002_sanity/customers` | 13 | yes (manager, viewer, account admin) |
| Edit Customer Details on an order | `003_integration/customers` | 6 | yes |
| Pick-first Billed To | `002_sanity/billed-to` | 3 | yes |
| Add New Customer | `003_integration/add-new-customer` | 14 | yes |
| Move this DO? | `003_integration/move-do` | 4 | yes |
| Picking a seed customer and giving them a phone number | `004_e2e/pick-first` | 1 | yes |
| A paper keeps the customer it was written with | `004_e2e/snapshot-at-issue` | 7 | yes |
| A customer with a Chinese name is found by its Pinyin | `004_e2e/pinyin-search` | 6 | yes |
| New customers: short codes and the four-row type-ahead | `004_e2e/pinyin-search` | 3 | yes |
| A customer's page on the Customers screen | `004_e2e/customers-directory` | 5 | yes (manager, viewer) |
| Adding a customer from the Customers screen | `004_e2e/customers-directory` | 3 | yes |
| Customers A to Z, Z to A and the letter rail | `004_e2e/customers-directory` | 6 | yes |
| Change customer on a draft invoice: who is offered it, and its dialog | `002_sanity/change-customer` | 6 | yes (manager, viewer) |
| Change customer on a draft invoice | `004_e2e/rebill-draft` | 4 | yes |
| Billed To, Delivery To and Ordered By | `002_sanity/billed-to-wording` | 4 | yes |
| Logo picker in the Letterhead editor | `002_sanity/logo-picker` | 4 | yes (account admin) |
| Main contractors filter and the Action Centre entry | `002_sanity/main-contractor-filter` | 9 (1 only in the seven-year world) | yes (manager, viewer, account admin) |
| The Masthead part of a customer's page | `004_e2e/main-contractor-profiles` | 10 | yes |
| The masthead form and its logo picker | `004_e2e/main-contractor-profiles` | 8 | yes |
| Main contractors on the Customers screen, in Billed To, and for a viewer | `004_e2e/main-contractor-profiles` | 8 | yes (manager, viewer) |
| The Masthead choice on a new order, with none and with the seeded ones | `002_sanity/do-masthead` | 6 (4 only in the seven-year world) | yes (manager) |
| The masthead on the delivery order sheet | `004_e2e/do-masthead` | 16 | yes (manager, account admin) |
| The masthead on the paper, the phone and for a viewer | `004_e2e/do-masthead` | 6 | yes (manager, viewer, account admin) |
| An order whose masthead has not reached the computer | `004_e2e/do-masthead` | 6 (only in the seven-year world) | yes (manager, viewer; a browser of the test's own) |
| View preferences | `003_integration/view-preferences` | 6 | yes |
| What each role sees | `003_integration/role-enforcement` | 3 | yes |
| The local database across tabs and through the first catch-up | `003_integration/local-database` | 4 | yes (a browser of the test's own) |
| Not written yet (`@pending`, `test.fixme`) | `003_integration/pending` | 2 | yes |
| Order to invoice | `004_e2e/order-to-invoice` | 4 | yes |
| Discounts and surcharges on a draft invoice (desktop) | `004_e2e/invoice-modifiers` | 14 | yes (manager) |
| Refusals of discounts and surcharges (wording, the ten-line cap, a disabled Issue) | `004_e2e/invoice-modifiers` | 16 | yes (manager) |
| Discounts and surcharges on Edit invoice | `004_e2e/invoice-modifiers` | 10 | yes (manager) |
| Discounts and surcharges on a phone, on a paid or voided invoice, and by role | `004_e2e/invoice-modifiers` | 12 | yes (manager, viewer, account admin) |

Each sanity module has its `TEST_COVERAGE_PLAN.md` and `TEST_IMPLEMENTATION.md`.

## Pass-rate history

| Date | Passed | Failed | Skipped | Total | Notes |
|------|--------|--------|---------|-------|-------|
| 2026-12-10 | 150 | 0 | 49 | 199 | Screenplay in the spec code; HTTP specs rewritten; no signed-in browser identity |
| 2026-12-10 | 197 | 0 | 2 | 199 | Browsers signed in through the enrolment helper (contract (e)); only the 2 `@pending` skip |
| 2026-12-11 | 199 | 0 | 3 | 202 | Second-tab Retry and first catch-up totals added, run against `fix/db-worker-opfs-lock-and-zero-state`; the third skip waits for the contract |
| 2026-12-11 | 201 | 0 | 2 | 203 | Contract 2026-12-11 (c): the `in-use` reason asserted, and Retry while the first tab is open; only the 2 `@pending` skip |
| 2026-12-11 | 206 | 0 | 2 | 208 | Contract 2026-12-11 (d): an issued invoice edited on the paper on a desktop (5 sanity tests); only the 2 `@pending` skip |
| 2026-12-11 | 225 | 0 | 2 | 227 | Contract 2026-12-11 (e): the Customers screen and Edit Customer Details (19 tests); only the 2 `@pending` skip |
| 2026-12-11 | 247 | 0 | 2 | 249 | Contract 2026-12-11 (f): pick-first Billed To, Add New Customer and Move this DO? (22 tests); `FillOrderSheet` adds a new customer through Add New Customer; only the 2 `@pending` skip |
| 2026-12-11 | 252 | 0 | 2 | 254 | Contract 2026-12-11 (h): a paper keeps the customer it was written with (5 end-to-end tests, a saved letterhead, papers read on a phone-sized window); the new helper sentence; only the 2 `@pending` skip |
| 2026-12-12 | 254 | 0 | 2 | 256 | Contract 2026-12-11 (i) and (j): 2 tests of the locked order sheet on a wide window (the old names stay after a rename; the phone is the new one); only the 2 `@pending` skip |
| 2026-12-12 | 263 | 0 | 2 | 265 | Contract 2026-12-12 (a): customers found by Pinyin, short codes from Pinyin, and the four-row type-ahead (9 end-to-end tests); the 69 existing tests of the customer, picker, order and invoice specs pass unchanged; only the 2 `@pending` skip |
| 2026-12-13 | 277 | 0 | 2 | 279 | Contract 2026-12-12 (b): the Customers directory (14 end-to-end tests: a page for each customer, + Add customer, A to Z / Z to A and the rail); `EditTheCustomer` opens the customer's page first; only the 2 `@pending` skip. Four earlier full runs each had one or two real failures, three of them setup timeouts in unrelated order tests (see the journal) |
| 2026-12-13 | 291 | 0 | 2 | 293 | Contract 2026-12-13 (a): Change customer on a draft invoice (6 sanity and 4 end-to-end tests) and the Billed To / Delivery To / Ordered By wording (4 sanity tests); no existing test needed changing; only the 2 `@pending` skip.
| 2026-12-13 | 329 | 0 | 2 | 331 | Contract 2026-12-13 (b): main contractor profiles (mastheads) on the Customers screen and the shared logo picker (12 sanity and 26 end-to-end tests); no existing Letterhead test asserted the old logo copy; only the 2 `@pending` skip.
| 2026-12-13 | 353 | 0 | 13 | 366 | Contract 2026-12-13 (c) and (d): the masthead on the delivery order sheet, the paper, the phone line and for a viewer (6 sanity and 28 end-to-end tests), the seeded mastheads of the seven-year world (5 tests that run only there) and the masthead-not-on-this-computer state, reached by failing the directory pull of a browser of the test's own (6 end-to-end tests that run only in the seven-year world); the Main contractors empty-state test is skipped in the seven-year world. 13 skips: the 2 `@pending` placeholders and the 11 seven-year-world tests. |
| 2026-12-15 | 387 | 18 | 13 | 418 | Contract 2026-12-14 (a): discounts and surcharges on a draft invoice and on Edit invoice, on a desktop and a phone, and by role (52 end-to-end tests, all passing on their own). The suite is not green against this application branch: 16, 18 and 18 failures in three full runs, all in older tests that submit a second order for an existing customer, plus the admin enrolment refusals that follow a timed-out test; the same tests pass alone. |
