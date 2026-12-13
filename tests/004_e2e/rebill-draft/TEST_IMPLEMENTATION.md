# Change customer on a draft invoice: test implementation

**Suite:** E2E (`tests/004_e2e/rebill-draft/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-13

**Files:**
- `invoices_change-customer-on-a-draft.spec.ts` (4 tests, tags `@e2e`, `@needs-identity`, `@invoices`, `@customers`, fixture `manager`, `test.slow()`).

**Notes:**
- Tasks: `OpenTheChangeCustomerDialog`, `ChooseTheCustomerForTheDraft` (type, press the row, wait for the sentence about what will happen), `AddTheCustomerForTheDraft` (Add New Customer in the dialog, phone and address, add), `PressInTheChangeCustomerDialog` (confirm or cancel, and wait for the dialog to go). Questions: `TheDraftInvoice`, `TheInvoices`, `TheOrderCard`.
- The customer picked is made first, so the last order made (the one whose DO number is remembered) is the one on the draft that is changed.
- A picked customer already has a draft of its own, and a change makes a new draft for it rather than joining that one, so it has two afterwards.
- The Orders list is opened afresh (the app is reopened) before the card is read, so the test reads what was saved, not what the screen last drew.
- The sums are fixed by the test's own order; no seed figure is used.
