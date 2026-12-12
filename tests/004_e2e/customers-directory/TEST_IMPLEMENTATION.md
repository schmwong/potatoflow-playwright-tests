# The Customers directory: test implementation

**Suite:** E2E (`tests/004_e2e/customers-directory/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-12

**Files:**
- `customers_customer-page.spec.ts` (5 tests, tags `@e2e`, `@needs-identity`, `@customers`, fixtures `manager` and `viewer`, `test.slow()`).
- `customers_add-customer.spec.ts` (3 tests, same tags, fixture `manager`, `test.slow()`).
- `customers_a-to-z-and-rail.spec.ts` (6 tests, same tags, fixture `manager`, `test.slow()`).

**Notes:**
- The order of the list is asserted with `CheckText.inThisOrder`: the names must appear in this order, and other customers may lie between them, so customers made by other tests do not matter. The four seed customers are in four letters.
- The Chinese names (大华茶餐室, 魏氏茶楼) are used by no other test. 大华茶餐室 is filed under D, between Chen and Lian; 魏氏茶楼 under W, a letter nobody else has, so a press on W starts at it.
- The rail's stops are `rail-entry` buttons (`data-key`), visually hidden; a click on them is refused as not visible, so `PressALetterOnTheCustomerRail` gives the stop the focus and presses Enter.
- `SortTheCustomers` waits for the pressed button before it returns (the list is reordered a moment before `aria-pressed` changes, and a rail press in that moment is lost).
- The Add New Customer box from `customers-add` is filled by `FillTheNewCustomer`, which now also fills `newcustomer-person` and `newcustomer-aliases`.
