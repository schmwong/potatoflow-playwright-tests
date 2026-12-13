# The masthead on the delivery order: test implementation

**Suite:** E2E (`tests/004_e2e/do-masthead/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-13

**Files:**
- `orders_masthead-on-the-sheet.spec.ts` (16 tests, tags `@e2e`, `@needs-identity`, `@orders`, `@customers`, fixtures `manager`, `admin`; `test.slow()`).
- `orders_masthead-not-on-this-computer.spec.ts` (6 tests, tags `@e2e`, `@needs-identity`, `@orders`, fixtures `manager`, `freshBrowser`; seven-year world only, each skipped in the small world; `test.setTimeout(600_000)`: a fresh browser's first sync of about 1,400 orders is slow).
- `orders_masthead-on-the-paper-the-phone-and-a-viewer.spec.ts` (6 tests, the same tags, fixtures `manager`, `viewer`, `admin`; `test.slow()`).

**Notes:**
- Tasks in `screenplay/tasks/order-masthead/`: `StartAnOrderForTheCustomer`, `StartAnOrderOnAPhoneForTheCustomer`, `ChooseTheOrdersMasthead`, `UseThisCustomersMasthead`, `TypeTheOrderedBy`, `SubmitAnOrderFor` (remembers the DO number), `WriteAnOrderFor`, `OpenTheSavedOrder`, `OpenTheOrderNumbered`, `OpenThePaperOfTheOrder`, `PressEditOnTheOrder`; `tasks/enrolment/BringTheDirectoryBack`; the new interaction `SelectOption`. Questions: `TheOrderMasthead`. Locators: `screenplay/ui/locators/order-masthead.ts`.
- The mastheads other tests made stay in the run, so the choice is asserted for the masthead a test made, never as the whole list.
- The tests that read our own letterhead have the account admin save one (the words the papers spec saves). A saved letterhead stays for the rest of the run; no test after this folder in the last project expects none.
- The missing-masthead tests use `freshBrowser.withoutTheDirectory.ofTheManager()` / `.ofTheViewer()` (`screenplay/fixtures/`): a new context with `**/api/directory/pull**` fulfilled with 503 before its first load (never aborted), closed at the end of the test. The worker's own page never gets the route.
- A phone-sized window is restored by the ability when the test ends.
