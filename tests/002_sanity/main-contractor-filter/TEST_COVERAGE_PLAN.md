# Main contractors filter and the Action Centre entry: test coverage plan

**Suite:** Sanity (`tests/002_sanity/main-contractor-filter/`)  **Source:** contract 5.2i (2026-12-13 (b))
**Test cases:** 9  **Fixtures:** `manager`, `viewer`, `admin`  **Updated:** 2026-12-13

| # | Test | When | Then |
|---|------|------|------|
| 1 | A manager is offered Main contractor profiles | the first screen is opened | the entry "Main contractor profiles" is shown |
| 2 | A viewer is offered it | the first screen is opened | the same |
| 3 | An account admin is not | the first screen is opened | no such entry |
| 4 | The Customers screen offers the pills | Customers is opened | "Show", All (pressed) and Main contractors (not pressed), and no sentence about main contractors |
| 5 | The entry opens Customers on Main contractors (manager) | the entry is pressed | Main contractors is pressed, All is not, and the sentence says what a main contractor is |
| 6 | The same for a viewer | the entry is pressed | the same |
| 7 | No masthead made yet | the entry is pressed | "No customer has a masthead yet." and no customer |
| 8 | All brings the list back | All is pressed | All is pressed again, the sentence is gone and the seed customers are listed |
| 9 | In the seven-year world, Main contractors lists the seeded customers | the entry is pressed | Main contractors is on, and each customer of the three seeded mastheads (four customers) is listed with the Masthead tag |

**Ordering assumption (test 7):** the small world has no masthead, and the tests that make one are in `tests/004_e2e/`, which run after this folder. The seven-year world (`npm run e2e:serve:uat`, contract 2026-12-13 (c)) starts with three mastheads, so test 7 is **skipped there** and test 9 runs only there.

Not covered: the filter and the entry on a phone; with a search typed (both apply).
