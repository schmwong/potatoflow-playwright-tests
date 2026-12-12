# Finding customers by Pinyin, short codes and the four-row type-ahead: test implementation

**Suite:** E2E (`tests/004_e2e/pinyin-search/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-12

**Files:**
- `customers_find-by-pinyin.spec.ts` (6 tests, tags `@e2e`, `@needs-identity`, `@customers`, `@orders`, `@invoices`, fixture `manager`, `test.slow()`).
- `customers_short-codes-and-picker-cap.spec.ts` (3 tests, tags `@e2e`, `@needs-identity`, `@customers`, `@orders`, fixture `manager`, `test.slow()`; the cap test sets a longer timeout because it makes five customers).

**Notes:**
- `CustomerBuilder.called(name)` makes a customer with exactly that name and a phone nobody else has; `CustomerBuilder.named` cannot make a Chinese name.
- Each Chinese name is used by one test, and the names do not contain one another, so the app's "like name" warning does not appear and no short code is numbered.
- The cap test makes five customers named `E2E Cap …` and types `E2E Cap`; the existing `offersAddNewCustomerLast(4)` checks four rows and Add New Customer last.
- The search boxes `orders-search` and `invoices-search` were not in the locators before; they are now in `OrdersLocators` and `InvoicesLocators`.
