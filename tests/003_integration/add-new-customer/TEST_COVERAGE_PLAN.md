# Add New Customer: test coverage plan

**Suite:** Integration (`tests/003_integration/add-new-customer/`)  **Source:** contract 5.2f (2026-12-11 (f))
**Test cases:** 14  **Fixture:** `manager`  **Updated:** 2026-12-11

| # | Test | When | Then |
|---|------|------|------|
| 1 | The dialog | opens Add New Customer with a name and phone typed | heading, labels, hint, Close, Add this customer; name and phone started; Company selected |
| 2 | Escape | presses Escape | closed; focus on the Billed To name box |
| 3 | Close | presses Close | closed |
| 4 | No name | clears the name and adds | "Please type a name first." |
| 5 | No phone | adds with no phone | "Please add a phone number." |
| 6 | Short phone | types 5 digits and adds | the six-digit refusal |
| 7 | Adding | chooses Person, types an address, adds | dialog closed; Billed To holds the name and phone |
| 8 | Saved with the order | adds, finishes and submits the order | the Customers screen lists the customer |
| 9 | Exact duplicate | adds the name and phone of an existing customer | "This customer is already here." and its words; one match; Use this customer; no add button |
| 10 | Use on the exact match | presses Use this customer | Billed To holds that customer |
| 11 | Same phone, other name | adds | "A customer like this is already here." and its words; Use this customer; Add anyway; no Add this customer |
| 12 | Add anyway | presses Add anyway | Billed To holds the new name and the phone |
| 13 | A like name | adds "Acme" with a new phone | the like-customer warning naming Acme Trading |
| 14 | Use on a like name | presses Use this customer | Billed To holds Acme Trading |

Not covered: a press outside the dialog, "Adding…" while working, and the like-name rule beyond one example.

## Component inventory

`TheNewCustomerDialog` (question); `OpenAddNewCustomer`, `FillTheNewCustomer`, `PressInTheNewCustomerDialog`, `AddANewCustomer` (tasks); `NewCustomerLocators`.
