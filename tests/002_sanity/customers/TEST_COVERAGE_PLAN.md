# Customers screen: test coverage plan

**Suite:** Sanity (`tests/002_sanity/customers/`)  **Source:** contract 5.2e (2026-12-11 (e))
**Test cases:** 13  **Fixtures:** `manager`, `viewer`, `admin`  **Updated:** 2026-12-11

A manager or a viewer opens Customers from Home or the first screen; a manager can edit a customer; an account admin cannot reach it. The seed
customers (`ACME`, `BETA`, `STALL`, `TEMPLE`) are only looked at: a test that changes a customer changes one it made through an order.

| # | Test | When | Then |
|---|------|------|------|
| 1 | Seed customers listed, editable | opens Customers | four rows with their codes, no phone or address; Edit shown, no view-only sentence |
| 2 | Search narrows | searches "Acme" | one row, Acme Trading |
| 3 | No match | searches words nobody has | "No customer matches. Try fewer words." |
| 4 | The form of a seed customer | presses Edit on Acme Trading | Company name holds the name, the other boxes are empty; labels, helper, Save, Close, no Cancel |
| 5 | Close | presses Close | no editor, no message |
| 6 | Saving an address | types an address and saves | "Saved the details of <name>."; the row shows the address |
| 7 | Nothing changed | saves with no change | "Nothing was changed." |
| 8 | No name | clears both names and saves | the no-name refusal |
| 9 | Phone cannot be lost | clears the phone and saves | the keep-a-phone refusal |
| 10 | Short phone | types 5 digits and saves | the six-digit refusal |
| 11 | Duplicate | gives customer B the name and phone of customer A | the duplicate refusal |
| 12 | A viewer | opens Customers | rows; "You can look at customers, but not change them."; no Edit |
| 13 | An account admin | opens the app | People is shown; no Customers button |

Not covered: "The details could not be saved. Please try again." (needs a failure the contract does not give a way to cause), "Showing the first 200
customers" (needs 200 customers), `customers-loading`, `customers-problem`, `customers-try-again`, `customers-none` for an empty list, and the Other
names box (only its label and emptiness).

## Component inventory

`TheCustomers`, `TheCustomerForm` (questions); `OpenTheCustomers`, `SearchTheCustomers`, `EditTheCustomer`, `FillTheCustomerForm`, `SaveTheCustomer`,
`CloseTheCustomerForm`, `MakeACustomer` (tasks); `CustomersLocators`, `CustomerFormLocators` in `ui/locators/customers.ts`; the `admin` actor fixture.
