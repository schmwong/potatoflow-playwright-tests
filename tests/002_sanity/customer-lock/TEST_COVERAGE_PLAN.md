# Customer lock on ticks: test coverage plan

**Suite:** Sanity (`tests/002_sanity/customer-lock/`)  **Source:** contract 5.2b, "Customer lock on ticks" (2026-12-10 (d))
**Test cases:** 10  **Fixture:** `manager` (skips with a stated reason without a browser identity)  **Updated:** 2026-12-10

Ticking a delivery order on a draft invoice locks the list to that customer. Ticking, gathering and letting go write nothing.
Background for every test (Given): the manager has 2 orders for customer Alpha and 1 for customer Beta, and has the delivery orders open.

| # | Test | When | Then |
|---|------|------|------|
| 1 | The first tick greys every other customer's cards | ticks Alpha's first order | Beta's cards are greyed, inert, "Different customer"; Alpha's are not greyed |
| 2 | The customer's other draft-invoice orders are gathered under a sticky header | ticks Alpha's first order | gathered group at the top, header "Choosing orders for <name · phone>", holds 2 of Alpha and none of Beta |
| 3 | Later ticks move nothing | ticks Alpha's second order (Given: first ticked, card order noted) | cards in the noted order; move bar counts 2 |
| 4 | Cards glide when motion is allowed | ticks Alpha's first order (Given: normal motion, glides noted) | at least one card has glided |
| 5 | No card glides under reduced motion | ticks Alpha's first order (Given: reduced motion, glides noted) | no card glided; gathered group still at the top |
| 6 | Lock lets go: untick the last ticked order | unticks | nothing gathered, nothing greyed, no move bar |
| 7 | Lock lets go: clear selection | clears the selection | same |
| 8 | Lock lets go: move to the other draft | moves to the other draft | same |
| 9 | Move bar offers both moves, no old hint | ticks Alpha's first order | Move to Existing Draft… enabled, New Solo Draft(s) shown, old hint absent |
| 10 | A customer with no other open draft | ticks Beta's only order | Move to Existing Draft… disabled; hint "This customer has no other open draft invoice." |

## Component inventory

| Component | Layer | Status |
|-----------|-------|--------|
| `TickOrder`, `UntickTheLastTickedOrder`, `ClearTheSelection`, `MoveTickedToTheOtherDraft`, `MoveTickedToNewSoloDrafts` | Task (`tasks/ticks/`) | Exists |
| `SubmitANewOrder`, `NoteTheCardOrder`, `NoteHowManyCardsHaveGlided` | Task (`tasks/orders/`) | Exists |
| `AskTheBrowserForMotion` | Task (`tasks/view/`) | Exists |
| `TheCustomerLock`, `TheGatheredGroup`, `TheMoveBar`, `TheCards`, `TheOrderList` | Question | Exists |
| `CheckElement`, `CheckLayout`, `CheckBrowser`, `CheckAgainstNote` | Check | Exists |

## Gaps and questions for the contract

- A contract run cannot enrol a browser as a seeded person, so these tests skip until `E2E_STORAGE_STATE_MANAGER_ANNA` names a state file.
- The ids of the order sheet and the Move to Existing Draft dialog (`billed-name`, `orders-move-target`, `orders-move-confirm`, ...) are used as written in the contract; they have not been run against a signed-in browser.
