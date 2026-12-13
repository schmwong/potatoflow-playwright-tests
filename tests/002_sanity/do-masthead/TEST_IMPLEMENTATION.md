# Masthead choice on a new order, with none and with the seeded ones: test implementation

**Suite:** Sanity (`tests/002_sanity/do-masthead/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-13

**Files:**
- `orders_masthead-none-and-seeded.spec.ts` (6 tests, tags `@sanity`, `@needs-identity`, `@orders`, fixture `manager`).

**Notes:**
- Tasks: `StartAnOrderForTheCustomer`, `StartAnOrderOnAPhoneForTheCustomer` (in `screenplay/tasks/order-masthead/`). Questions: `TheOrderMasthead`. Locators: `screenplay/ui/locators/order-masthead.ts`. Seed helpers: `seededMastheadNamed`, `customerOfMasthead` in `tests/support/seed.ts`.
- A test that does not apply to the world of the run is skipped with its reason (`test.skip`, by `seedWorld()`).
- Run the seven-year tests with `npm run e2e:serve:uat -- npm --prefix ../playwright-tests test -- tests/002_sanity/do-masthead`.
