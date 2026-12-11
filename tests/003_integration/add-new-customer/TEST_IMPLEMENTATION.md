# Add New Customer: test implementation

**Suite:** Integration (`tests/003_integration/add-new-customer/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-11

**File:** `customers_add-new-customer.spec.ts` (14 tests, tags `@integration`, `@needs-identity`, `@customers`, `@orders`, fixture `manager`, `test.slow()`).

**Notes:** the warnings about a customer already there show after Add this customer is pressed, not while typing. A customer made here is a company unless
Person is chosen. The like-name test uses the seed customer Acme Trading, which is only read.
