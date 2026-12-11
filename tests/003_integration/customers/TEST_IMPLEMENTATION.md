# Edit Customer Details on an order: test implementation

**Suite:** Integration (`tests/003_integration/customers/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-11

**File:** `customers_edit-details-in-order.spec.ts` (6 tests, tags `@integration`, `@needs-identity`, `@customers`, `@orders`, fixture `manager`, `test.slow()`).

**New components:** see the plan.
**Notes:** a saved order opens in view mode; Edit gives it its boxes, and only then is Edit Customer Details offered. Test 2 asserts an absence, so it passes before the
sheet has finished reacting to the typing: it shows the button is not there, not that it was withdrawn.
