# Account menu: test coverage plan

**Suite:** Sanity (`tests/002_sanity/account-menu/`)  **Source:** contract 5.2c and 5.2d (2026-12-10 (d))
**Test cases:** 6  **Fixture:** `manager`  **Updated:** 2026-12-10

The account menu holds Timeline style (Classic, Ruler) and Card density (Comfortable, Compact, Condensed). The density segments under the lists and
Ctrl or Cmd with the wheel no longer change anything: the wheel is the browser's own zoom again.
Background (Given): the manager is on the first screen.

| # | Test | When | Then |
|---|------|------|------|
| 1 | Menu has both groups | opens the account menu | headings Timeline style and Card density; 2 + 3 radios; Classic and Comfortable checked |
| 2 | Entries ≥ 48 px high | opens the account menu | every entry ≥ 48 high |
| 3 | Choosing a density closes the menu | chooses Compact | menu is closed |
| 4 | The density sets the list | opens the delivery orders (Given: Compact chosen) | list `data-density="compact"` |
| 5 | Old density segments gone | opens the delivery orders | none of the ids removed on 2026-12-10 is on the screen |
| 6 | Ctrl + wheel not taken from the browser | turns the wheel holding Control (Given: list open, density noted) | page did not cancel the wheel; density as noted |

## Component inventory

`TheAccountMenu`, `TheApp` (questions); `OpenTheAccountMenu`, `ChooseCardDensity`, `ChooseTimelineStyle`, `ChooseFromAccountMenu`, `NoteTheListDensity`,
`TurnWheelHolding` (tasks); `CheckBrowser.sawControlWheelUncancelled` reads the page instrument. All exist.
