# Account menu: test implementation

**Suite:** Sanity (`tests/002_sanity/account-menu/`)  **Status:** Complete; runs against a browser signed in through the enrolment helper  **Updated:** 2026-12-10

**File:** `account_menu.spec.ts` (6 tests, tags `@sanity`, `@needs-identity`, `@account`, fixture `manager`). `beforeEach` opens the app.

**New components:** question `TheAccountMenu`; tasks in `tasks/view/`; locators `AccountMenuLocators` in `ui/locators/shell.ts`.
**Notes:** the wheel check relies on the page instrument (`abilities/BrowseTheWeb.ts`) that records every wheel event and whether the page cancelled it.
