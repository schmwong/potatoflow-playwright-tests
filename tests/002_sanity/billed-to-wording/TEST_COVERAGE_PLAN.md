# Billed To, Delivery To and Ordered By: test coverage plan

**Suite:** Sanity (`tests/002_sanity/billed-to-wording/`)  **Source:** contract 2026-12-13 (a), 5.2b, 5.2a-5
**Test cases:** 4  **Fixtures:** `manager`  **Updated:** 2026-12-13

Billed To is who pays, Delivery To is who gets the goods, and Ordered By is only what prints on the DO. The printed invoice keeps "Bill To" and the printed DO keeps "Ordered By"; they are not asserted here.

| # | Test | When | Then |
|---|------|------|------|
| 1 | A new order explains who pays and who gets the goods | a new order is started on a wide window | under Billed To: "Who pays. The invoice is for this customer. Not printed on the DO."; under Delivery To: "Who gets the goods. Printed on the DO." |
| 2 | The order form of a phone explains the same | a new order is opened on a phone-sized window | the same two lines |
| 3 | A wide order card says Billed To and Delivery To | the Orders list is opened | the card says Billed To with the customer, Delivery To …, and never "Ordered by" |
| 4 | A phone's order card says Delivery To and Billed To | the orders are opened on a phone-sized window | "Delivery To <name>" and "Billed To <name>", never "Ordered by" |

Not covered: the phone invoice screen's "Billed To <name>" heading; the refusal "Please choose who is billed."; the refusals for a missing Ordered By name; the labels of the section buttons ("Edit Billed To", "Edit Delivery To", "Edit Ordered By") and of History; the printed paper.
