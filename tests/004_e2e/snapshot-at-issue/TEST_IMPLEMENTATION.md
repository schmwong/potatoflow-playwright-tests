# A paper keeps the customer it was written with: test implementation

**Suite:** E2E (`tests/004_e2e/snapshot-at-issue/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-12

**File:** `customers_snapshot-at-issue.spec.ts` (7 tests, tags `@e2e`, `@needs-identity`, `@customers`, `@orders`, `@invoices`, fixtures `admin` and `manager`, `test.slow()`).

**Notes:**
- `beforeEach` has the admin save the letterhead; the letterhead stays for the rest of the run.
- The papers are read on a window the size of a phone (390 x 844), which opens `print-do` and `print-invoice`. `BrowseTheWeb.startAfresh` gives the page its first size back before the next test.
- A customer's new name is made so that it does not contain the old one, so "does not show" cannot match by accident.
- A phone card of an order or invoice is found by the customer's name now, which is what the card reads.
- The two locked-sheet tests use `OpenTheLockedOrderSheet` and `TheLockedOrderSheet`; they open the order from Orders on a wide window and wait for `screen-order-locked`.
