# Change customer on a draft invoice: who is offered it, and its dialog (sanity)

**Suite:** Sanity (`tests/002_sanity/change-customer/`)  **Source:** contract 5.5.5 (2026-12-13 (a))
**Test cases:** 6  **Fixtures:** `manager`, `viewer`  **Updated:** 2026-12-13

| # | Test | When | Then |
|---|------|------|------|
| 1 | A manager is offered Change customer on a draft with an order | the seed draft of Beta Foods is opened | Change customer is shown and enabled |
| 2 | A viewer is not offered it | the viewer opens the same draft | no Change customer |
| 3 | An issued invoice is not offered it | (an invoice is made and issued) | no Change customer |
| 4 | The dialog asks for a customer | Change customer is pressed | the heading, "This draft is billed to <name>.", the picker, the sentence that asks for a customer, Change customer disabled |
| 5 | A customer is chosen | a customer is picked | "The order on this draft will be billed to <name> too.", "Order and invoice numbers stay the same. Who gets the goods does not change.", Change customer enabled |
| 6 | Cancel changes nothing | Cancel is pressed | the dialog is gone, the draft is still for the same customer, no sentence of a change |

Not covered: an edit draft of an issued invoice, a paid or voided invoice, a phone and a draft with no order (none of these is offered Change customer; only an issued invoice and a viewer are tried).
