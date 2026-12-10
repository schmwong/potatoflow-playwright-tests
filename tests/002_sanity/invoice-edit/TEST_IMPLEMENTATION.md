# Editing an issued invoice on the paper: test implementation

**Suite:** Sanity (`tests/002_sanity/invoice-edit/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-11

**File:** `invoice_edit-on-the-paper.spec.ts` (5 tests, tags `@sanity`, `@needs-identity`, `@invoices`, fixture `manager`, `test.slow()`).

**New components:** question `TheInvoiceEdit`; tasks `MakeAnIssuedInvoice`, `EditTheInvoice`, `ChangeTheQuantity`, `NoteTheInvoiceFigures`,
`CancelTheEdit` in `tasks/invoices/`; locators `IssuedInvoiceLocators` and `InvoiceEditLocators` in `ui/locators/invoices.ts`.
**Notes:** item ids repeat in every order, so every item locator is scoped to the `n`-th `invoice-edit-order`. Sums are matched as whole
amounts (`$25.00` never passes for `$125.00`), and the invoice total is compared by its sum, not its whole text.
