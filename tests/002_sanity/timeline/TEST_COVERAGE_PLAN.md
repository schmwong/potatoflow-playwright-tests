# Sticky headers and the Classic scrubber: test coverage plan

**Suite:** Sanity (`tests/002_sanity/timeline/`)  **Source:** contract 5.2d (2026-12-10 (d))
**Test cases:** 7  **Fixture:** `manager`  **Updated:** 2026-12-10

Each group header is sticky and 40 px high under the pinned stack; the scrubber is a keyboard slider with its pill to the left of the 48 px track.
Background (Given): the manager is on the first screen.

| # | Test | When | Then |
|---|------|------|------|
| 1 | Group headers sticky and 40 px high | opens the delivery orders | first group head `position: sticky`, 40 px ± 1 |
| 2 | Vertical slider with a spoken value | opens the delivery orders | `role=slider`, vertical, `tabindex=0`; `aria-valuetext` not empty; value between min and max |
| 3 | Visible focus ring | focuses the order timeline | outline ≥ 3 px |
| 4 | End goes to the last month | presses End (Given: list spans > 1 month) | `aria-valuenow` = `aria-valuemax` |
| 5 | Home goes to the first month | presses Home (Given: End pressed) | `aria-valuenow` = 0 |
| 6 | ArrowDown moves on | presses ArrowDown (Given: Home pressed) | `aria-valuenow` ≥ 1 |
| 7 | Hover pill wholly left of the track | rests the mouse on the track | pill's right edge ≤ track's left edge |

Tests 4 to 6 skip, with the reason stated, when the world has orders in a single month.

## Component inventory

`TheTimeline` (question); `FocusTheOrderTimeline`, `PressAKeyOnTheOrderTimeline`, `RestTheMouseOnTheOrderTimeline`,
`ConfirmTheListSpansMoreThanOneMonth` (tasks); `CheckElement`, `CheckLayout` (checks); `ui/locators/timeline.ts`. All exist.

## Gaps and questions for the contract

- The Ruler timeline's slider behaviour is not described as a slider; it is not covered here.
- The seven-year jump (`orders-back-to-latest`) can now run on the seven-year world (`npm run e2e:serve:uat`); it is not written yet (see `tests/003_integration/pending/`). The End, Home and ArrowDown tests need the list to span two months: in the small world the orders the suite makes do that.
