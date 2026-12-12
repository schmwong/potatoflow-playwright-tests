# Change customer on a draft invoice: test coverage plan

**Suite:** E2E (`tests/004_e2e/rebill-draft/`)  **Source:** contract 5.5.5 (2026-12-13 (a)), with 5.2f for Add New Customer
**Test cases:** 4  **Fixtures:** `manager`  **Updated:** 2026-12-13

An invoice never changes customer, so Change customer replaces the plain draft with a new draft for the chosen customer, moves the order onto it (its DO number kept) and closes the old draft. Each test makes its own customers through orders; the order that is changed is 3 x $5.00 = $15.00.

| # | Test | When | Then |
|---|------|------|------|
| 1 | An existing customer is picked | the customer is picked in the dialog and Change customer is pressed | the screen shows the draft for that customer with "This draft is now billed to …", one order with its DO number and $15.00 |
| 2 | A new customer is added in the dialog | Add New Customer is filled and added, then Change customer is pressed | the same, for the new customer |
| 3 | Back from the new draft lands on the list | Back is pressed | the list is shown, the old customer has no draft, the picked customer has two (its own and the new one) |
| 4 | The order is now billed to the new customer | the Orders list is opened afresh | the new customer's card has the DO number the order was made with and is on a draft invoice; the old customer has no card |

Not covered: History's two sentences ("Draft made for another customer", "Draft closed: customer changed"); offline; a draft with several orders (every order moves; its sentence reads "All n orders"); the refusals in `invoice-rebill-problem` (typing the draft's own customer finds no row, only Add New Customer, so "This draft is already for …" was not reached through the screen); the printed DO and invoice of the moved order; a phone.
