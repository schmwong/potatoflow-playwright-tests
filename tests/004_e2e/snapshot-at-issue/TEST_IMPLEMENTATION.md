# A paper keeps the customer it was written with: test implementation

**Suite:** E2E (`tests/004_e2e/snapshot-at-issue/`)  **Status:** 5 tests run; 2 written and blocked (`test.fixme`, annotation `blocked`)  **Updated:** 2026-12-12

**File:** `customers_snapshot-at-issue.spec.ts` (7 tests, 2 of them `test.fixme`; tags `@e2e`, `@needs-identity`, `@customers`, `@orders`, `@invoices`, fixtures `admin` and `manager`, `test.slow()`).

**Notes:**
- `beforeEach` has the admin save the letterhead; the letterhead stays for the rest of the run.
- The papers are read on a window the size of a phone (390 x 844), which opens `print-do` and `print-invoice`. `BrowseTheWeb.startAfresh` gives the page its first size back before the next test.
- A customer's new name is made so that it does not contain the old one, so "does not show" cannot match by accident.
- A phone card of an order or invoice is found by the customer's name now, which is what the card reads.
- The two locked-sheet tests use `OpenTheLockedOrderSheet` and `TheLockedOrderSheet`; they wait for `screen-order-locked`, which an order written in the run does not reach. Change `test.fixme` to `test` when the contract gives a way to reach one.
