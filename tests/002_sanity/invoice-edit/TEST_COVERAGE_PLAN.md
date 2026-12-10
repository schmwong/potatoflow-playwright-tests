# Editing an issued invoice on the paper: test coverage plan

**Suite:** Sanity (`tests/002_sanity/invoice-edit/`)  **Source:** contract 5.5.1, 5.5.7 and changelog 2026-12-11 (d)
**Test cases:** 5  **Fixture:** `manager`  **Updated:** 2026-12-11

On a desktop, changing an issued invoice (`screen-invoice-edit`) edits the items on the paper: each order is an `invoice-edit-order` block,
the orders that can be put on are in `invoice-edit-others` under it, and `invoice-edit-panel` keeps the buttons, a summary and the total,
with no text boxes. A contract run has no letterhead, so `invoice-edit-no-letterhead` stands in place of `invoice-paper`: the paper itself
and `invoice-paper-total` are not asserted.
Background (Given): the manager made one order of 2 × $12.50 for a customer of the test's own and issued its invoice.

| # | Test | When | Then |
|---|------|------|------|
| 1 | Items are boxes in the order block | opens Edit invoice | description, quantity, price, amount, remove, Add another item, order total, Take this order off in `invoice-edit-order`; item, order, summary and panel total read $25.00 |
| 2 | Panel has no text boxes | opens Edit invoice | Issue invoice, Cancel Edit, one summary order, the total; no input and no item or order control in the panel |
| 3 | Orders to put on are under the paper | opens Edit invoice | `invoice-edit-others` with `invoice-edit-other` or `invoice-edit-none-to-add` |
| 4 | Amounts change as typed | types quantity 3 (Given: Edit invoice open) | item, order, summary and panel total read $37.50 |
| 5 | Cancel Edit changes nothing | presses Cancel Edit (Given: figures noted, quantity 3 typed) | same number, same total, still Unpaid, Edit invoice shown |

Not covered: Enter and Tab on the paper, Remove and Add another item, Take this order off, Put this order on, Issue on a real change, the
narrow window below 1120 px, and the phone.

## Component inventory

`TheInvoiceEdit` (question); `MakeAnIssuedInvoice`, `EditTheInvoice`, `ChangeTheQuantity`, `NoteTheInvoiceFigures`, `CancelTheEdit` (tasks);
`IssuedInvoiceLocators`, `InvoiceEditLocators` in `ui/locators/invoices.ts`.
