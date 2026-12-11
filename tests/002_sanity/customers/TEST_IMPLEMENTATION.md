# Customers screen: test implementation

**Suite:** Sanity (`tests/002_sanity/customers/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-11

**File:** `customers_screen.spec.ts` (13 tests, tags `@sanity`, `@needs-identity`, `@customers`, fixtures `manager`, `viewer`, `admin`, `test.slow()`).

**New components:** see the plan. The `admin` actor sits on the worker's admin page; the account admin can be set up once per run, so only one test uses it.
**Notes:** a customer made by typing a name into an order is stored as a person's name (the form's "Person’s name"), not a company; the seed customers
are companies. Test-made customers have a name nobody else's has, so a search finds exactly one row.
