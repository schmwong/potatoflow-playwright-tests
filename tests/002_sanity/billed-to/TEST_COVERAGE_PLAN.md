# Pick-first Billed To: test coverage plan

**Suite:** Sanity (`tests/002_sanity/billed-to/`)  **Source:** contract 5.2f (2026-12-11 (f))
**Test cases:** 3  **Fixture:** `manager`  **Updated:** 2026-12-11

A customer must be picked under Billed To on a new order. Tests that need a customer make one through an order of their own.

| # | Test | When | Then |
|---|------|------|------|
| 1 | Unknown customer refused | submits an order with a name and phone nobody has | "Please pick a customer from the list, or choose Add New Customer."; no DO number |
| 2 | Add New Customer last | types "Acme" under Billed To | one customer row; Add New Customer is the last `role="option"` row and is not a customer row |
| 3 | Exact name and phone | submits an order for a customer typed in full | the order is saved |

Not covered: that nothing is written to the customers after the refusal (the Customers screen is not looked at).

## Component inventory

`TheBilledTo` (question); `StartANewOrder`, `TypeTheBilledTo`, `FillTheOrderBody`, `SubmitTheOrder`, `MakeACustomer` (tasks); `BilledToLocators`.
