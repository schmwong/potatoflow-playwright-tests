# Billed To, Delivery To and Ordered By: test implementation

**Suite:** Sanity (`tests/002_sanity/billed-to-wording/`)  **Status:** Complete  **Updated:** 2026-12-13

**Files:**
- `orders_billed-to-delivery-to-ordered-by.spec.ts` (4 tests, tags `@sanity`, `@needs-identity`, `@orders`, fixture `manager`, `test.slow()`).

**Notes:**
- The helper lines are asserted word for word (`TheBilledToWording`); the two sentences are exported constants there.
- A wide card's headline `orders-billed` holds the customer only; the words "Billed To" are the card's label, so the check reads the card's words. A phone's card puts both words in its text, found by the customer's name.
- A phone-sized window is made by `ResizeWindow.toAPhone()` and the app is reopened, as the paper tests do; the page gets its first size back before the next test.
