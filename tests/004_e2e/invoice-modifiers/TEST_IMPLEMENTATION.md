# Discounts and surcharges on invoices: test implementation

**Suite:** E2E (`tests/004_e2e/invoice-modifiers/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-25

**39 tests**: 27 (52 before the review of 2026-12-19 against `docs/contract/testing-pyramid.md`) and 12 added with contract 5.2l (2026-12-25 (a)).

**Files** (all tags `@e2e`, `@needs-identity`, `@invoices`; `test.slow()`):
- `invoices_modifiers-on-a-draft.spec.ts` (7 tests, fixture `manager`).
- `invoices_modifier-refusals.spec.ts` (5 tests, fixture `manager`).
- `invoices_modifiers-on-edit-invoice.spec.ts` (7 tests, fixture `manager`).
- `invoices_modifiers-on-a-phone-and-by-role.spec.ts` (8 tests, fixtures `manager`, `viewer`, `admin`).
- `invoices_modifiers-on-the-paper.spec.ts` (6 tests, fixtures `manager`, `admin`; the admin saves a letterhead first, because a paper shows only once there is one).
- `invoices_modifiers-in-the-order-history.spec.ts` (3 tests, fixture `manager`).
- `invoices_modifiers-in-the-seven-year-world.spec.ts` (3 tests, fixture `manager`; skipped unless `E2E_SEED_WORLD=uat`, which `npm run e2e:serve:uat` sets).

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
- The paper (5.2l): locators in `screenplay/ui/locators/invoice-paper-modifiers.ts`, question `ThePaperModifiers`, words in `screenplay/support/paper-words.ts` (the plain hyphen of the paper against the U+2212 of the screen: the two sets of words are kept apart on purpose). On Edit invoice the paper has no `invoice-paper-modifier` rows: its lines are the editable boxes inside the order, and only `invoice-paper-total` follows them.
- The printed delivery order is read through `ThePrintedOrder.showsNoTraceOfTheLines`: it looks at `customer-copy` only, because the locked order sheet carries the History and so legitimately says "Discount added".
- The History is read on the locked order sheet (`OpenTheOrderHistory`). `IssueTheEditAndWait` waits for the issued invoice, because the edit is written after the press; reading the History straight after `IssueTheEdit` finds the older version.
- The seeded invoices (`OpenTheSeededInvoice`): the list is ordered by the dates of the orders, so "the newest" of a state is not always the first card; the task opens, in list order, the cards of the state with enough orders that are billed to a seeded customer (`seededCustomerNames()`), and takes the first whose paper has a row. The draft's four rows are compared in any order, because the paper lists the orders by date.
- Percentages of a seeded invoice are checked by shape (`ANY_DISCOUNT_AMOUNT`, `ANY_SURCHARGE_AMOUNT`), their figures depend on the seed's items; the fixed amounts are checked exactly. The world has its own letterhead, so those tests save none.
