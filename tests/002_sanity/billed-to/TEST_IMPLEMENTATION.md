# Pick-first Billed To: test implementation

**Suite:** Sanity (`tests/002_sanity/billed-to/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-11

**File:** `orders_pick-first-billed-to.spec.ts` (3 tests, tags `@sanity`, `@needs-identity`, `@customers`, `@orders`, fixture `manager`, `test.slow()`).

**Notes:** moving focus to `billed-phone` closes the type-ahead, so a test that needs the list open types the phone first. `FillOrderSheet` now adds a new
customer with Add New Customer; a second order for a customer that already exists passes `existingCustomer: true` and types the name and phone in full.
