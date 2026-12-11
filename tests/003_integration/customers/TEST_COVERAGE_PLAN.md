# Edit Customer Details on an order: test coverage plan

**Suite:** Integration (`tests/003_integration/customers/`)  **Source:** contract 5.2e (2026-12-11 (e))
**Test cases:** 6  **Fixture:** `manager`  **Updated:** 2026-12-11

Under Billed To on an order the manager can open Edit Customer Details, a dialog holding the customer form. Each test makes a customer through an order of
its own, opens that order and presses Edit.

| # | Test | When | Then |
|---|------|------|------|
| 1 | Offered on a saved order | opens the saved order and presses Edit | Edit Customer Details is shown |
| 2 | Not offered for a typed customer | types a customer's name and phone on a new order | Edit Customer Details is not shown |
| 3 | The dialog | opens Edit Customer Details | headed "Edit <name>"; the form holds the name and phone; labels, helper, Save, Close |
| 4 | Escape | presses Escape | dialog closed; focus on Edit Customer Details; Billed To as it was |
| 5 | Close | presses Close | dialog closed; focus on Edit Customer Details; Billed To as it was |
| 6 | Saving | changes the name and phone and saves (Given: a new address and a new first item typed, not saved) | Billed To holds the new name and phone; the address and item are as typed |

Not covered: a press outside the dialog (the contract says it closes without saving), Edit Customer Details absent on a locked order (needs a locked order),
and the Customers screen showing the new details afterwards.

## Component inventory

`TheOrderSheetCustomer`, `TheCustomerForm` (questions); `OpenCustomerDetailsOnTheOrder`, `OpenTheOrderForEditing`, `StartANewOrder`, `TypeTheBilledTo`,
`ChangeTheOrder`, `FillTheCustomerForm`, `SaveTheCustomer`, `CloseTheCustomerForm`, `MakeACustomer` (tasks); `CustomerDialogLocators`; `CheckElement.hasValue` and `isFocused`.
