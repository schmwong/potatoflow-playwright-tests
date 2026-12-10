# Sticky headers and the Classic scrubber: test implementation

**Suite:** Sanity (`tests/002_sanity/timeline/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-10

**File:** `orders_timeline-and-headers.spec.ts` (7 tests, tags `@sanity`, `@needs-identity`, `@timeline`, fixture `manager`).
`beforeEach` opens the app. The slider reads its state from `aria-value*` attributes with retrying checks, so a test waits for the app to settle.

**New components:** question `TheTimeline`; tasks in `tasks/timeline/`. **Reuses:** `OpenTheOrdersList`, `CheckElement`, `CheckLayout`.
