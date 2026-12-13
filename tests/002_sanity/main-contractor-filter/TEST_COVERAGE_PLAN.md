# Main contractors filter and the Action Centre entry: test coverage plan

**Suite:** Sanity (`tests/002_sanity/main-contractor-filter/`)  **Source:** contract 5.2i (2026-12-13 (b))
**Test cases:** 8  **Fixtures:** `manager`, `viewer`, `admin`  **Updated:** 2026-12-13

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

**Ordering assumption (test 7):** the contract seeds no masthead, and the tests that make one are in `tests/004_e2e/`, which run after this folder. When mastheads are seeded (a later application change), test 7 is to be changed.

Not covered: the filter and the entry on a phone; with a search typed (both apply).
