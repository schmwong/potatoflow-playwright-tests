# A paper keeps the customer it was written with: test coverage plan

**Suite:** E2E (`tests/004_e2e/snapshot-at-issue/`)  **Source:** contract 5.2e, "A paper keeps the customer it was written with" (2026-12-11 (h), (j))
**Test cases:** 7  **Fixtures:** `admin` (saves the letterhead), `manager`  **Updated:** 2026-12-12

Each test makes a customer of its own, writes a paper, changes the customer on the Customers screen, then reads the paper on a phone-sized window.

| # | Test | When | Then |
|---|------|------|------|
| 1 | An issued invoice prints the customer as it was issued | the customer's name, phone and address are changed, then the printed invoice is opened | Bill To holds the old name, phone and address and none of the new |
| 2 | The invoice screen shows the new name | the customer is changed, then the issued invoice is opened on a wide window | the invoice screen is billed to the new name |
| 3 | A saved order prints the names it was saved with | the customer is changed, then the printed order is opened | Delivery To and Ordered By read the old name and not the new |
| 4 | A new version of an order is written on the customer as they are that day | the order is changed and saved with Done, then the printed order is opened | Ordered By reads the new name |
| 5 | A draft invoice prints the customer as they are now | the customer is changed, then the printed draft invoice is opened | Bill To holds the new name, phone and address and none of the old |
| 6 | The locked order sheet of a wide window shows the names the order was saved with (2026-12-11 (j)) | the customer is renamed, then the locked order sheet is opened on a wide window | Delivery To, Ordered By and Billed To read the old name and not the new |
| 7 | The locked order sheet shows the billed customer's phone as it is now | the same | the phone under Billed To is the new phone |

**Letterhead.** No paper is drawn until a letterhead is saved, and a contract run has none, so each test first has the account admin save one (the same words each time, so
repeating it changes nothing). It stays for the rest of the run, so this folder is in the last project; the invoice edit tests, which expect none, run earlier.

**Locked order sheet (6 and 7).** An order is locked once its invoice is issued (or paid), or when it is voided. The tests make the order, issue its invoice, rename the customer and open the order from Orders on a wide window; whether the order was opened before does not matter.

**The helper sentence.** The new sentence under `customer-helper` is asserted by `TheCustomerForm.hasItsWordsAndButtons`, which the Customers screen and Edit Customer Details tests already use.

**Not covered:** a Delivery To that was written by hand (it is not the customer's record); a second invoice issued after the edit (it would pick up the new details); the order sheet's own
printed copy made by `toolbar-print` on a wide window; papers made before the change.

## Component inventory

`SaveTheLetterhead`, `ChangeTheCustomer`, `IssueTheDraftInvoiceOf`, `RewriteTheOrder`, `OpenTheOrderPaper`, `OpenTheInvoicePaper`, `OpenTheLockedOrderSheet`, `ResizeWindow`, `ThePrintedOrder`, `ThePrintedInvoice`, `TheLockedOrderSheet`.
