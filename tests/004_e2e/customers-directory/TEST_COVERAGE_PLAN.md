# The Customers directory: test coverage plan

**Suite:** E2E (`tests/004_e2e/customers-directory/`)  **Source:** contract 5.2h (2026-12-12 (b)), with 5.2e and 5.2f
**Test cases:** 14  **Fixtures:** `manager`, `viewer`  **Updated:** 2026-12-12

The seed customers are only looked at. A test that saves or needs a Chinese name makes a customer of its own through an order; the others add one with + Add customer.

**The customer's page** (`customers_customer-page.spec.ts`)

| # | Test | When | Then |
|---|------|------|------|
| 1 | A press on a row opens the customer's page, read only, with Edit for a manager | the row of Acme Trading is pressed | the page is open with the name and `ACME`, no form, and Edit |
| 2 | Close in the form returns to the customer's page and saves nothing | Close is pressed in the form | the page is back, no form, no message |
| 3 | Save in the form returns to the list and says the details were saved | an address is typed and Save pressed | the list is back with "Saved the details of …" and no page |
| 4 | A viewer sees the page and no Edit | the viewer presses a row | the page is shown with no Edit |
| 5 | A viewer has no + Add customer on the list | the viewer opens Customers | no + Add customer |

**Adding from the Customers screen** (`customers_add-customer.spec.ts`)

| # | Test | When | Then |
|---|------|------|------|
| 6 | A customer added with + Add customer is saved at once and listed | a company with a person and other names is added | "Added <name>." and the row |
| 7 | The customer is found by one of its other names | the other name is searched for | the customer's row |
| 8 | The page shows the person to ask for and the other names | the customer's row is pressed | the page shows both |

**A to Z, Z to A and the rail** (`customers_a-to-z-and-rail.spec.ts`)

| # | Test | When | Then |
|---|------|------|------|
| 9 | A → Z lists the customers from A to Z | A → Z is pressed | A → Z is pressed and the seed customers are Acme, Beta, Chen, Lian |
| 10 | Z → A lists them from Z to A | Z → A is pressed | Lian, Chen, Beta, Acme |
| 11 | A Chinese name is filed under the first letter of its Pinyin | the list is opened | Chen, the Chinese name (under D), Lian, in this order |
| 12 | A press on a letter starts the list at that letter | W is pressed on the rail | the first heading is W, Back to start is shown, the Chinese customer under W is listed |
| 13 | With Z → A a letter starts the list at that letter and goes down | Z → A, then L | the first heading is L; Lian then Chen |
| 14 | Back to start returns to the top | L, then Back to start | the first heading is A and Back to start is gone |

**Existing tests changed.** `EditTheCustomer` now opens the customer's page first, then presses Edit there; the Customers sanity test that a manager "can edit" the rows now checks that the rows have no Edit; the Close test also checks the page is back; the Add New Customer dialog test expects "Company name", "Person’s name (optional)" and "Other names (optional)".

**The rail.** A letter is pressed through the rail's keyboard buttons (`rail-entry`, the stop gets the focus and Enter is pressed), as the contract lists them. The sort button is waited for to say it is pressed before the rail is used, because a press on the rail in the same instant is lost.

**Not covered:** the Invoices "A–Z Customer" sort and rail by Pinyin; the Add New Customer label switching between "Company name" and "Person’s name"; `#` (digits and symbols) filed last; the "Z → A" rail with a Chinese name; the search placeholder and the "N orders" line; 200 rows at a time; the phone layout.

## Component inventory

`OpenTheCustomers`, `OpenTheCustomerPage`, `EditTheCustomer`, `CloseTheCustomerForm`, `FillTheCustomerForm`, `SaveTheCustomer`, `MakeACustomer`, `AddACustomerOnTheCustomersScreen`, `SearchTheCustomers`, `SortTheCustomers`, `PressALetterOnTheCustomerRail`, `GoBackToTheStartOfTheCustomers`, `TheCustomers`, `TheCustomerDetails`.
