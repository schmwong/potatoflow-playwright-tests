# Customer lock on ticks: test implementation

**Suite:** Sanity (`tests/002_sanity/customer-lock/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-10

**File:** `orders_customer-lock.spec.ts` (10 tests, tags `@sanity`, `@needs-identity`, `@orders`, fixture `manager`).
`beforeEach` is the Background: customers are built by `CustomerBuilder`, orders are made through the screens, and the app is reloaded to the order list.

**Reuses:** tasks `OpenTheApp`, `OpenTheOrdersList`, `SubmitANewOrder`, `TickOrder`, `UntickTheLastTickedOrder`, `ClearTheSelection`,
`MoveTickedToTheOtherDraft` (`PickFirstDraftToMoveTo`), `NoteTheCardOrder`, `NoteHowManyCardsHaveGlided`, `AskTheBrowserForMotion`;
questions in `questions/orders/TheCustomerLock.ts` and `TheOrderList.ts`; locators in `ui/locators/orders.ts`.

**Notes:** the glide count comes from the page instrument in `abilities/BrowseTheWeb.ts` (it counts calls to `Element.prototype.animate`
and changes nothing). Run with `npm run test:sanity` through the harness; output goes to `logs/`.
