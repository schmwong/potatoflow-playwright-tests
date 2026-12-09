# List cards and touch targets: test coverage plan

**Suite:** Sanity (`tests/002_sanity/cards/`)  **Source:** contract 5.2b and 5.2d (2026-12-10 (d))
**Test cases:** 7  **Fixture:** `manager`  **Updated:** 2026-12-10

The customer first, one line of figures, no second status line, and buttons and tick boxes of at least 48 px.
Background (Given): the manager has 2 orders for customer Alpha and is on the first screen.

| # | Test | When | Then |
|---|------|------|------|
| 1 | A card names who is billed first, large and bold | opens the delivery orders | headline ≥ 18 px, weight ≥ 600 |
| 2 | One status badge, no second status line | opens the delivery orders | one badge; its words appear once on the card |
| 3 | One line of figures with a formatted date | opens the delivery orders | `DO-nnnnnn · Mon D, YYYY · N item(s)` |
| 4 | Tick box in a 48 px square | opens the delivery orders | tick label ≥ 48 × 48 |
| 5 | Card buttons ≥ 48 px high and 8 px apart | opens the delivery orders | every button ≥ 48 high; same-row gaps ≥ 8 |
| 6 | Move bar buttons ≥ 48 px high | ticks Alpha's first order (Given: list open) | every move bar button ≥ 48 high |
| 7 | An invoice card has no note that repeats its badge | opens the invoices | no note equals a status word |

## Component inventory

`TheOrderCard`, `TheMoveBar`, `TheInvoices` (questions); `CheckLayout`, `CheckText`, `CheckElement` (checks); `OpenTheOrdersList`,
`OpenTheInvoicesList`, `TickOrder` (tasks). All exist.

## Gaps and questions for the contract

- A half pixel is allowed on every "at least 48" so sub-pixel layout cannot fail a test.
- Phone-width cards lead with the DO number (a known scoped gap); these tests use a desktop-wide window.
