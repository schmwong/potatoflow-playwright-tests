# Main contractor profiles (mastheads): test implementation

**Suite:** E2E (`tests/004_e2e/main-contractor-profiles/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-13

**Files:**
- `customers_masthead-on-a-customer.spec.ts` (10 tests, tags `@e2e`, `@needs-identity`, `@customers`, fixture `manager`, `test.slow()`).
- `customers_masthead-form-and-logo.spec.ts` (8 tests, same tags, fixture `manager`, `test.slow()`).
- `customers_main-contractors-list-and-tags.spec.ts` (8 tests, same tags, fixtures `manager` and `viewer`, `test.slow()`).

**Notes:**
- Tasks in `screenplay/tasks/masthead/`: `StartAMasthead`, `FillTheMastheadForm`, `PressSaveInTheMastheadForm`, `SaveTheMasthead`, `CloseTheMastheadForm`, `MakeAMasthead` (from the first screen to a saved masthead), `OpenTheMastheadChoice`, `ChooseAMasthead`, `EditTheMasthead`, `DetachTheMasthead`, `OpenTheMainContractors`, `PickTheCustomersFilter`, `TypeTheDeliveryTo`. `ChooseALogo` (in `tasks/logo/`) works in both places the picker is.
- Questions: `TheCustomerMasthead`, `TheMastheadForm`, `TheLogoPicker`, `TheMainContractors`. Test data: `MastheadBuilder` and `Pictures` (made in memory).
- Each test adds its own customer (and masthead), with names nobody else has, so it never meets another test's masthead. A test that needs a customer without a masthead adds one or uses a seed customer that no test gives a masthead.
- The tests that have a viewer look at what the manager made in the same test; the viewer opens the app after the manager has saved, and reads with the usual retries.
- A masthead needs internet to make or edit; the run is online. Attach, choose another and detach are done on screen only; offline is not tried.
