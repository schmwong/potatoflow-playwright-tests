# Change customer on a draft invoice: who is offered it, and its dialog (sanity): test implementation

**Suite:** Sanity (`tests/002_sanity/change-customer/`)  **Status:** Complete  **Updated:** 2026-12-13

**Files:**
- `invoices_change-customer-dialog.spec.ts` (6 tests, tags `@sanity`, `@needs-identity`, `@invoices`, `@customers`, fixtures `manager` and `viewer`, `test.slow()`).

**Notes:**
- Tests 1 and 2 only look at the seed's Beta Foods draft. The others make a customer of their own through orders, so nothing of the seed is changed.
- The dialog's sentences are asserted word for word through `TheDraftInvoice`; a failure says which sentence differed and never quotes the page.
- The issued-invoice test ends on its Given (an issued invoice is open) and then asserts: there is no step that changes anything to describe in a When.
