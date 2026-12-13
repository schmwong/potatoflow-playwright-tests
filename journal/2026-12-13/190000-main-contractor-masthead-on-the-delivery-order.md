# Journal — The main contractor masthead on the delivery order, and the seeded mastheads

**Date**: 2026-12-13
**Task**: Sync contract entries 2026-12-13 (c) and (d), make the empty-state test independent of the seed, and add tests of the masthead on the delivery order sheet, the paper view, the phone line, a viewer, and an order whose masthead has not reached the computer
**Branch**: feat/main-contractor-profiles-do-sheet-and-uat-seed
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a phone-sized window; the small contract world, and the seven-year world for the seeded mastheads

## Summary

The contract now has entries 2026-12-13 (c) and (d). A customer's masthead reaches the order: a Masthead choice under Billed To follows Billed To until it is picked by hand, the head of the paper is the masthead (live, read only), nothing of our own name is printed on a main contractor's paper, Ordered By prints there only when other names are typed, the phone form has one read-only line, and the seven-year world holds three made-up mastheads. 34 tests were added (6 sanity, 28 end to end) and pass; 11 of them run only in the seven-year world (the 5 seeded-masthead tests and the 6 tests of the missing-masthead state) and were run there separately (they pass). The Main contractors empty-state test no longer assumes the seed: it is skipped in the seven-year world, and a seven-year-only test lists the seeded customers instead. No existing test needed another change.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-13 (c); new section 5.2j; the seeded mastheads section and the summary shape in section 3; 5.2i seed sentences; changelog entry | Sync with the contract of the application change (branch name only) |
| `tests/002_sanity/do-masthead/` | 6 tests, plan and notes | No part drawn while no masthead is held (wide and phone); the three seeded mastheads and the one shared by two customers (seven-year world) |
| `tests/002_sanity/main-contractor-filter/` | Empty-state test skipped in the seven-year world; one seven-year-only test; plan and notes | The seed is no longer empty everywhere |
| `tests/004_e2e/do-masthead/` | 28 tests, plan and notes | The choice and its follow rule, the paper, our name, Ordered By, saved orders and versions, a locked order, the paper view, the phone line, a viewer, and the missing-masthead state and its recovery (seven-year world) |
| `screenplay/`, `tests/support/seed.ts` | New: `SelectOption`; order-masthead tasks, question and locators; seeded-masthead helpers; a spacing-tolerant words helper; `freshBrowser.withoutTheDirectory`, `BringTheDirectoryBack`, `OpenTheOrderNumbered`, `WriteAnOrderFor` | Drive and read the new parts; read seeded names from the summary |

Contract items used: `sheet-masthead`, `masthead-select`, `masthead-follow`, `sheet-masthead-name`, `masthead-note`, `masthead-fallback-note`, `ordered-by-masthead-note`, `order-masthead-line`, `letterhead` (`data-source`), `sheet-billed-to` (`data-accent`), `toolbar-print`, `print-button`, `paper-ordered-by`, `mastheads[]` in the seed summary.

## Findings

- **Resolved by contract (d):** a viewer does not open the sheet, so `sheet-masthead-name` is for a manager's order that is not open for editing. The viewer test asserts the paper view; `sheet-masthead-name` is covered on a manager's saved and locked order.
- **Resolved by contract (d):** the "not on this computer" state is reached by giving a browser of the test's own a directory pull that answers 503 (never an abort) from before its first load, in the seven-year world. A first sync in that world is slow (the tests allow 600 s each).
- A heading set on two lines (a Chinese and a Latin name) has no space where the line breaks, so its text reads joined; the check allows that.
- In the seven-year world the viewer and account admin fixtures waited for an orders total of 1402 and read 1400 (180 s timeout), so the sanity tests that use them fail there. The manager tests are unaffected. This is in the existing fixture wait, not in these tests, and is not new to this change; the default (small world) run is not affected.
- With no letterhead saved, no `letterhead` block is drawn on a sheet that uses our own letterhead, so `data-source="ours"` can only be read after the account admin saves one; the tests that need it do so first.

## Verification

| Run | Result |
|-----|--------|
| Application on the paired branch, clean tree; rebuilt (build output only) | Pass |
| New tests, small world | 32 passed, 5 skipped (the seven-year-only tests) |
| Seven-year-only sanity tests, seven-year world | 5 passed (after the heading check allowed a line break); one of them timed out at 30 s once, while the app was busy after the slow missing-masthead file, so the file now uses `test.slow()` |
| Missing-masthead tests, seven-year world | 6 passed, twice |
| Full suite, small world | 353 passed, 0 failed, 13 skipped (366 tests), 35.3 min |
| Unit specs, typecheck, structure check | 19 passed; pass |

## Not covered, and why

- Offline picks; the phone's "waiting" line; the Order again copy; a logo other than PNG on the paper; printing to paper; the History line of a changed masthead.
- The seven-year tests were not run together with the full suite (they need the seven-year world).

## Next steps

- Merge the application change first, then this branch straight after.
