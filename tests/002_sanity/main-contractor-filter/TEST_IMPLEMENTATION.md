# Main contractors filter and the Action Centre entry: test implementation

**Suite:** Sanity (`tests/002_sanity/main-contractor-filter/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-13

**Files:**
- `customers_main-contractors-filter.spec.ts` (9 tests, tags `@sanity`, `@needs-identity`, `@customers`, fixtures `manager`, `viewer`, `admin`).

**Notes:**
- Tasks: `OpenTheMainContractors` (the first-screen entry), `PickTheCustomersFilter` (All or Main contractors). Questions: `TheMainContractors`. Locators: `screenplay/ui/locators/masthead.ts`.
- Test 7 relies on no masthead existing earlier in the run (see the plan) and is skipped in the seven-year world; test 9 runs only there and reads the seeded customers from the seed summary (`seededMastheads()` in `tests/support/seed.ts`).
