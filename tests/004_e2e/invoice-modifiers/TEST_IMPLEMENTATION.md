# Discounts and surcharges on invoices: test implementation

**Suite:** E2E (`tests/004_e2e/invoice-modifiers/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-19

**27 tests** (52 before the review of 2026-12-19 against `docs/contract/testing-pyramid.md`).

**Files** (all tags `@e2e`, `@needs-identity`, `@invoices`; `test.slow()`):
- `invoices_modifiers-on-a-draft.spec.ts` (7 tests, fixture `manager`).
- `invoices_modifier-refusals.spec.ts` (5 tests, fixture `manager`).
- `invoices_modifiers-on-edit-invoice.spec.ts` (7 tests, fixture `manager`).
- `invoices_modifiers-on-a-phone-and-by-role.spec.ts` (8 tests, fixtures `manager`, `viewer`, `admin`).

**Notes:**
- Locators: `screenplay/ui/locators/invoice-modifiers.ts`. One builder makes the two boxes (`DraftModifierBox` for `invoice-modifier-*`, `EditModifierBox` for `invoice-edit-modifier-*`); the lines count from 0 with discounts first. A test makes one order, so the ids are not scoped to an order.
- Tasks in `screenplay/tasks/invoice-modifiers/`: `AddAModifier` (the new line is given the place it will take), `ChangeTheModifier`, `RemoveTheModifier`, `FillTheBoxWithLines`, `LetTheDraftKeepWhatWasTyped` (waits out the product's own 800 ms pause), `OpenTheDraftInvoiceOfANewOrder`, `ReopenTheInvoice`, `IssueTheOpenDraft`, `IssueTheEdit`, `EditTheInvoiceOnAPhone`. Questions: `TheModifierBox`, `TheInvoiceModifiers`. Words, with the real minus sign (U+2212): `screenplay/support/modifier-words.ts`.
- Choosing "Amount ($)" or "Percent (%)" empties the figure, so the mode is chosen first and the figure typed after it.
- Pressing Issue writes what was typed first, so a test that issues needs no wait; the two that leave the draft and come back wait out the pause.
- The sum elements (`-items`, `-total`) hold only the figure; the words "Items" and "Order total" sit outside them.
- A phone's invoice cards do not carry `data-stage`, so a phone opens the invoice by who it is billed to (`ReopenTheInvoice.onAPhoneOf`); the customer is the test's own, so it has one invoice.
- The order is made on a desktop window, then the window is made the size of a phone before the invoice is opened (the ability gives it back its size after the test).
- A viewer sees an issued invoice's lines; a draft's lines are not on the viewer's computer, so the viewer test on a draft asserts only that there is nothing to type in.
- No seed figure is used: each test's own order fixes the sums.
