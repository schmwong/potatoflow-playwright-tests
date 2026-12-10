# List cards and touch targets: test implementation

**Suite:** Sanity (`tests/002_sanity/cards/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-10

**File:** `orders_cards-and-targets.spec.ts` (7 tests, tags `@sanity`, `@needs-identity`, `@orders`, fixture `manager`).
`beforeEach` makes the orders through the screens and reloads the app to the first screen; each test's When opens the list (or the invoices).

**New components:** questions `TheOrderCard` (`questions/orders/`), `TheInvoices` (`questions/invoices/`); checks `CheckLayout` (size, style, gap, place),
`CheckText` (words, once-only, no repeat). **Reuses:** `SubmitANewOrder`, `TickOrder`, `OpenTheOrdersList`, `OpenTheInvoicesList`.

**Notes:** checks print counts and flags only, never the words on a card.
