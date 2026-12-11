# Picking a seed customer and giving them a phone number: test implementation

**Suite:** E2E (`tests/004_e2e/pick-first/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-11

**File:** `orders_pick-seed-customer-and-phone.spec.ts` (1 test, tags `@e2e`, `@needs-identity`, `@customers`, `@orders`, fixture `manager`, `test.slow()`).

**Notes:** run it alone with `--grep` and the seed customer ends with a phone; run the Customers screen tests after it in the same world and
"seed customers have no phone" fails. The local test world starts again with every run.
