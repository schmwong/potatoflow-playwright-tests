# Move this DO?: test coverage plan

**Suite:** Integration (`tests/003_integration/move-do/`)  **Source:** contract 5.2f (2026-12-11 (f))
**Test cases:** 4  **Fixture:** `manager`  **Updated:** 2026-12-11

Each test makes two customers with an order each, opens the first order and presses Edit.

| # | Test | When | Then |
|---|------|------|------|
| 1 | The question | changes the billed customer and presses Done | "Move this DO?", "This DO will move to a new draft for <name>.", Move it, Cancel |
| 2 | Cancel | presses Cancel | dialog closed; still being edited; Billed To holds the new customer |
| 3 | Move it | presses Move it | dialog closed; order saved; the sheet shows the new customer |
| 4 | No change | presses Done without changing the customer | no question |

Not covered: the question on Submit and on Save changes, an order whose invoice is not a draft (no question), and the old customer's draft afterwards.

## Component inventory

`TheMoveDialog` (question); `PickACustomer`, `FinishEditingTheOrder`, `AnswerTheMoveQuestion`, `OpenTheOrderForEditing` (tasks); `MoveDoLocators`.
