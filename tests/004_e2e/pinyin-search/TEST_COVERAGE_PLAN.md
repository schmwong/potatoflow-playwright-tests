# Finding customers by Pinyin, short codes and the four-row type-ahead: test coverage plan

**Suite:** E2E (`tests/004_e2e/pinyin-search/`)  **Source:** contract 5.2g (2026-12-12 (a))
**Test cases:** 9  **Fixtures:** `manager`  **Updated:** 2026-12-12

Each test makes its customers through orders (a customer is saved when an order is saved), then searches. A Chinese name is used by one test only, so no short code gets a number and no name is a like name of another.

**Finding by Pinyin** (`customers_find-by-pinyin.spec.ts`)

| # | Test | When | Then |
|---|------|------|------|
| 1 | The Billed To type-ahead lists the customer for its whole Pinyin | `dahuachalou` is typed in the Billed To name box | the type-ahead lists the customer with the Chinese name |
| 2 | The Billed To type-ahead lists the customer for its Pinyin initials | `dhfd` is typed in the Billed To name box | the same |
| 3 | The Customers list lists the customer for the whole Pinyin | `dahua` is typed in the Customers search | the list has the customer's row |
| 4 | The Customers list lists the customer for the Pinyin initials | `dh` is typed in the Customers search | the same |
| 5 | The order list lists an order of the customer for the whole Pinyin | `dahua` is typed in the order search | the list has an order card billed to the customer |
| 6 | The invoice list lists an invoice of the customer for the Pinyin initials | `dh` is typed in the invoice search | the list has an invoice card billed to the customer |

**Short codes and the cap** (`customers_short-codes-and-picker-cap.spec.ts`)

| # | Test | When | Then |
|---|------|------|------|
| 7 | A Chinese-only name gets a short code from its Pinyin initials | the Customers list is searched for `大华餐厅` | the row's code is `DHCT` |
| 8 | A Chinese and a Latin name gets a short code from the Latin words first | the Customers list is searched for the Latin words | the row's code is `TWR` |
| 9 | The Billed To type-ahead holds four customers when five match | the shared words of five customers are typed in the Billed To name box | four customer rows, then Add New Customer as the last row |

**Why the rows are found by name.** Other customers whose Pinyin also begins `dahua` may be in the list (each test makes one), so no test counts all rows. The type-ahead holds only four customers, and a Latin name that merely contains the two letters `dh` (a test customer's made-up code can) is ranked before a customer found only by its Pinyin, so the two type-ahead tests type the whole Pinyin and the full initials of their customer's name, which no other customer has. The lists have no cap and use `dahua` and `dh`.

**Not covered:** the single character `王` (`WANG`) and the numbered clash (`DHCT2`); a Chinese word not finding a Latin name; the Delivery To type-ahead (it holds the same four rows); polyphonic surnames such as `曾` (`zeng`); the order of the four rows (exact name, then a name that starts with the words, then words anywhere, then Pinyin).

## Component inventory

`MakeACustomer`, `OpenTheCustomers`, `OpenTheOrdersList`, `OpenTheInvoicesList`, `StartANewOrder`, `SearchTheBilledTo`, `SearchTheCustomers`, `SearchTheOrders`, `SearchTheInvoices`, `TheBilledTo`, `TheCustomers`, `TheOrderList`, `TheInvoices`.
