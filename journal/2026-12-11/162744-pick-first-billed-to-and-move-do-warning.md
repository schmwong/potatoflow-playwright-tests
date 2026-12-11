# Journal — Pick-first Billed To, Add New Customer and "Move this DO?"

**Date**: 2026-12-11
**Task**: Add contract 2026-12-11 (f), move the order-making tasks to the pick-first flow, and add tests for the three new behaviours
**Branch**: feat/pick-first-billed-to-and-do-move-warning
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

A customer must now be picked under Billed To; typing an unknown name and phone and submitting is refused. A customer is added on purpose through
Add New Customer, and changing the billed customer of a saved order on a draft invoice asks "Move this DO?". The contract entry came from the
development session as a written specification and is now section 5.2f and a changelog entry. `FillOrderSheet` was the one place that typed a new
customer, so the 20 or so existing tests that make orders needed only that task changed, plus an `existingCustomer` flag on repeat orders. 22 new
tests (3 sanity, 18 integration, 1 end to end). The full suite passes.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-11 (f): section 5.2f, changelog entry, the Billed To row says a customer must be picked | The contract entry for the paired change |
| `screenplay/tasks/orders/FillOrderSheet.ts` | A new customer is added with Add New Customer; an existing one is typed in full. The rest of the sheet moved to `FillTheOrderBody` | The old typed-customer path is refused now |
| `screenplay/support/data/customers.ts` | `NewOrder.existingCustomer` | A second order for the same customer is typed in full, not added again |
| Existing specs (cards, customer lock, order to invoice) | Second order for the same customer passes `existingCustomer: true` | Same reason |
| Customers specs | A customer made through Add New Customer is a company, so the dialog and duplicate tests use Company name | A typed customer used to be a person |
| `tests/002_sanity/billed-to/` (3), `tests/003_integration/add-new-customer/` (14), `tests/003_integration/move-do/` (4), `tests/004_e2e/pick-first/` (1) | New specs | The three behaviours |
| `screenplay/tasks/customers/*`, `tasks/orders/*`, `questions/customers/*`, `ui/locators/customers.ts` | Add New Customer, pick, answer the move question, finish editing, submit and wait for the save; `TheBilledTo`, `TheNewCustomerDialog`, `TheMoveDialog`; `BilledToLocators`, `NewCustomerLocators`, `MoveDoLocators` | |
| `screenplay/checks/CheckElement.ts` | `isChecked` | Company and Person are radio buttons |

Contract items used: `billed-name`, `billed-phone`, `billed-name-options`, `billed-name-option`, `billed-add-new`, `order-error-billed-name`, the
`newcustomer-*` ids, `order-move-dialog`, `order-move-confirm`, `order-move-keep`, `order-done`, `order-edit`, `sheet-billed`, `customers-item` and its
phone.

## Findings

- **The served app build was stale again** and had to be rebuilt (build output only) before the new flows showed.
- **The like-customer warnings show after Add this customer is pressed**, for a like name as well as the same phone; the handoff did not say when. The
  contract entry records it.
- **A customer made through Add New Customer is a company** unless Person is chosen (a typed one used to be a person).
- **Moving focus to the phone box closes the type-ahead**, so a test that needs Add New Customer types the phone first and the name last.
- Pressing Submit and leaving the sheet at once can lose the save: tests that go on to another screen wait for the DO number first.
- The exact-match warning's customer row reads "<name> · <phone>"; the like-customer row reads the name only.

## Verification

| Run | Result |
|-----|--------|
| New and affected specs, through the harness, against the paired application branch (rebuilt) | 21 passed on the last run, after two rounds of fixes to tests |
| Full suite, same | 247 passed, 0 failed, 2 skipped (249 tests), 13.1 min |
| Typecheck, structure check, public-repo scan | Pass (249 tests listed) |

## Not covered, and why

- A press outside either dialog; "Adding…" while working.
- The move question on Submit and on Save changes (only Done is tested), and an order whose invoice is not a draft (no question).
- The like-name rule beyond one example (the seed customer Acme Trading).
- Nothing being written to the customers after the Submit refusal.

## Next steps

- Merge the application change first, then this branch straight after.
- The end-to-end test gives the seed customer Lian Shan Temple a phone number, so it sits in the last project; running the Customers screen tests after it in
  the same world would fail "seed customers have no phone".
