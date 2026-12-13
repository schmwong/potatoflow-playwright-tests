# Masthead choice on a new order, with none and with the seeded ones: test coverage plan

**Suite:** Sanity (`tests/002_sanity/do-masthead/`)  **Source:** contract 5.2j and the seed section of 3 (2026-12-13 (c))
**Test cases:** 6 (2 run in the small world, 4 only in the seven-year world)  **Fixtures:** `manager`  **Updated:** 2026-12-13

While a computer holds no masthead none of the new parts is drawn; the seven-year world (`npm run e2e:serve:uat`) starts with three made-up mastheads that are on the order without anyone making them.

| # | Test | World | When | Then |
|---|------|-------|------|------|
| 1 | No choice or note while none is held (wide) | small | a new order is started for a seed customer | no Masthead choice, selector, note or phone line |
| 2 | No Masthead line on the phone form while none is held | small | the phone form is opened for the same customer | the same |
| 3 | Evergreen Florist | seven-year | a new order is started for its customer | the choice shows it and the paper's head is its heading |
| 4 | Rose Valley Nursery | seven-year | the same | the same (a heading in a Chinese and a Latin name) |
| 5 | Maple Events group | seven-year | the same | the same (text only, no logo) |
| 6 | One masthead shared by two customers | seven-year | the second customer of Maple Events group is picked after the first | the choice shows the same masthead |

Names, headings and customer codes are read from the seed summary (`mastheads[]`, `parties[]`); nothing is hard-coded but the three masthead names the contract fixes.

**Ordering assumption (tests 1 and 2):** the small world has no masthead until a test makes one, and the tests that make one are in `tests/004_e2e/`, which run after this folder. Tests 3 to 6 are skipped in the small world; tests 1 and 2 are skipped in the seven-year world.

The Main contractors list of the seeded mastheads is in `tests/002_sanity/main-contractor-filter/` (its empty-state test is skipped in the seven-year world).

Not covered: a viewer's reading of the seeded mastheads; the saved orders (none carries a masthead until a test saves one).
