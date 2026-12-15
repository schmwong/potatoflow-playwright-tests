# Discounts and surcharges on invoices: test coverage plan

**Suite:** E2E (`tests/004_e2e/invoice-modifiers/`)  **Source:** contract 5.2k (2026-12-14 (a))
**Test cases:** 52  **Fixtures:** `manager`, `viewer`, `admin`  **Updated:** 2026-12-15

A manager adds discounts and surcharges to each order of a draft invoice (a desktop's block under the paper, a phone's order card) and to each order on Edit invoice. They are lines of the invoice, never of the delivery order; they are kept in the draft after a short pause and become part of the order when the invoice is issued. A percent is worked out on the items only, rounded half up. There are no seeded lines, so each test makes its own customer and order (3 x $6.00 = $18.00 on a draft; 2 x $12.50 = $25.00 on Edit invoice), which fixes every sum.

**`invoices_modifiers-on-a-draft.spec.ts` (14, desktop draft)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The empty box | the draft of a new order is opened | "No discounts or surcharges.", both Add buttons, no sums or problem; one block under the paper headed with the order number and date |
| 2 | Discount of dollars | "$5.50" is typed | the line comes to "−$5.50" (U+2212) with its name; Items $18.00, Order total $12.50, invoice total $12.50; "Everything you typed is kept." |
| 3 | Discount of a percent | "10%" is typed | "−$1.80"; Order total $16.20; invoice total $16.20 |
| 4 | Surcharge of dollars | "2.50" is typed | "$2.50" with no sign; Order total $20.50 |
| 5 | Surcharge of a percent | 7.5 is typed | "$1.35"; Order total $19.35 |
| 6 | Rounding half up | 0.25 percent is typed | "$0.05"; Order total $18.05 |
| 7 | A discount goes above a surcharge | a discount of 10% is added after a surcharge of $2 | Discount first, "−$1.80" (on the items, not on the surcharge), Surcharge "$2.00"; Order total $18.20 |
| 8 | Default names (discount) | two discounts are added | named "Discount", "Discount 2" |
| 9 | Default names (surcharge) | two surcharges are added | named "Surcharge", "Surcharge 2" |
| 10 | Changing how much empties the figure | "Percent (%)" is chosen on a line holding 5 | the figure is empty, the mode is percent |
| 11 | Remove a line | the first of two lines is removed | the other remains; the sums and the invoice total follow |
| 12 | Remove the last line | the only line is removed | the empty box; the invoice total is the items |
| 13 | The inspector | a discount and a surcharge are added | the inspector lists "Discount: Loyal customer −$5.00" and "Surcharge: Fuel $2.50" read-only |
| 14 | Kept | the app is opened again and the draft reopened | the same two lines as typed (percent kept as 10), the same sums and total |

**`invoices_modifier-refusals.spec.ts` (16, desktop draft)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | Discount with no name | the name is cleared | the sentence in an alert; Issue disabled, with `DO-…:` and the sentence beside it |
| 2 | Surcharge with no name | the name is cleared | the surcharge sentence |
| 3 | A name cannot pass 60 characters | 61 characters are typed | the box keeps 60; no problem; Issue free |
| 4 | Amount not a number | "abc" is typed | the amount sentence; the line comes to "−$0.00"; Issue waits |
| 5 | Three decimals | "1.005" is typed | the amount sentence; the figure stays as typed |
| 6 | Surcharge amount not a number | "abc" is typed | the surcharge's amount sentence; "$0.00" |
| 7 | Percent not a number | "abc" is typed | "Please check the percent of the discount. Type a number like 7.5, up to one hundred."; Issue waits |
| 8 | Percent above 100 | 101 is typed | the percent sentence; figure as typed; Order total = the items |
| 9 | Discounts more than the items | $18.01 is typed | "The discounts are more than the items. Please lower them."; figure as typed; Order total = the items; Issue waits |
| 10 | Two discounts together are more | a second $10 discount is added | the same sentence |
| 11 | Exactly the items is allowed | $18 is typed | no problem; Order total $0.00; Issue free |
| 12 | A name and no figure | only a name is typed | no problem; "−$0.00"; Issue free |
| 13 | Putting it right | the figure is changed to $5 | the sentence goes; Order total $13.00; Issue free |
| 14 | Removing the wrong line | the line is removed | the sentence goes; the empty box; Issue free |
| 15 | The limit | ten surcharges are added | "An order can have at most 10 discounts and surcharges."; both Add buttons disabled |
| 16 | Room again | one line of ten is removed | no limit sentence; both Add buttons enabled |

**`invoices_modifiers-on-edit-invoice.spec.ts` (10)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The empty box on Edit invoice | Edit invoice is opened | the empty box under the order |
| 2 | A discount | $5 is typed | "−$5.00"; Items $25.00, Order total $20.00; the order total and the panel total read $20.00 |
| 3 | A percent surcharge | 10% is typed | "$2.50"; Order total $27.50; both totals follow |
| 4 | A wrong line is said, not refused | a discount of $25.01 is typed | the sentence beside the lines; Order total = the items |
| 5 | Issue refused for too much discount | Issue invoice is pressed | `invoice-edit-problem` with `DO-…:` and the sentence; the edit screen stays |
| 6 | Issue refused for no name | Issue invoice is pressed | the surcharge sentence with `DO-…:` |
| 7 | An edit of lines only is issued | Issue invoice is pressed with a $5 discount and a $3 surcharge | the invoice total is $23.00 and lists both lines read-only |
| 8 | Issued lines come back | Edit invoice is opened on an invoice issued with lines | the lines as typed; Items $25.00, Order total $22.50; both totals read $22.50 |
| 9 | Change and remove, then issue | the discount is changed to 10%, the surcharge removed, and Issue pressed | the invoice total is $22.50 and lists only the discount ("−$2.50") |
| 10 | Remove all, then issue | both lines are removed and Issue pressed | the invoice total is $25.00 and lists no line |

**`invoices_modifiers-on-a-phone-and-by-role.spec.ts` (12)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The phone's box | the draft is opened on a phone | each order card holds its box; no single block under a paper; the empty box |
| 2 | A percent discount on a phone | 10 percent is typed | "−$1.80"; Order total $16.20; invoice total $16.20 |
| 3 | A surcharge on a phone | $2.50 is typed | "$2.50"; Order total $20.50 |
| 4 | A wrong line on a phone | 101 percent is typed | the percent sentence; Issue waits with `DO-…:` and the sentence |
| 5 | Kept on a phone | the draft is opened again | the same line and sums |
| 6 | Edit invoice on a phone | Edit invoice is opened | the box in the order card with the lines the invoice was issued with; Items $18.00, Order total $15.50 |
| 7 | Issued, as a manager | the issued invoice is opened | the two lines read-only; no box, no Add button, nothing to type in; total $15.50 |
| 8 | Paid | the invoice is marked paid | the lines read-only; nothing to type in |
| 9 | Voided | the invoice is voided | the lines read-only; nothing to type in |
| 10 | A viewer on the issued invoice | the viewer opens it | the lines read-only; nothing to type in; "You can look at this invoice, but not change it."; total $15.50 |
| 11 | A viewer on a draft | the viewer opens the manager's draft | nothing to type in; "You can look at this invoice, but not change it." |
| 12 | An account admin | the first screen is opened | no Invoices button |

**Not covered, and why:**
- A draft with several orders (a box for each, headed with its order number): a second order made for the same customer was not on the first order's draft when tried, so a draft with two orders needs the "+ Add DO from another draft…" flow, which is a separate subject.
- A viewer's read-only lines on a draft: the lines of a draft are kept in the manager's working copy and are not on the viewer's computer until the invoice is issued, so a viewer's draft lists none (the test asserts only that there is nothing to type in).
- The "not kept yet" line of `invoice-modifier-saved` (needs the autosave to fail); offline; the paper, the PDF and the History wording of a change (the contract says they come in a later change); the "more than 60 characters" sentence (the name box does not take a 61st character, so the browser cannot reach it).
