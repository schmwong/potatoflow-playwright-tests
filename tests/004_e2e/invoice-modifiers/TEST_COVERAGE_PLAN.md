# Discounts and surcharges on invoices: test coverage plan

**Suite:** E2E (`tests/004_e2e/invoice-modifiers/`)  **Source:** contract 5.2k (2026-12-14 (a)) and 5.2l (2026-12-25 (a))
**Test cases:** 39 (27 and 12)  **Fixtures:** `manager`, `viewer`, `admin`  **Updated:** 2026-12-25

A manager adds discounts and surcharges to each order of a draft invoice (a desktop's block under the paper, a phone's order card) and to each order on Edit invoice. They are lines of the invoice, never of the delivery order; they are kept in the draft after a short pause and become part of the order when the invoice is issued. A percent is worked out on the items only, rounded half up. There are no seeded lines, so each test makes its own customer and order (3 x $6.00 = $18.00 on a draft; 2 x $12.50 = $25.00 on Edit invoice), which fixes every sum.

These tests are right-sized against rule 1 of `docs/contract/testing-pyramid.md`: the arithmetic, rounding, ordering, default names, limits and the many cases of each refusal are proved below the browser by the application. A test here shows that the screen carries a rule once, with one example for each kind of line and of refusal, plus what only the whole shows (the test ids and words, the minus sign, what a role sees, the phone's layout, the wiring of keeping, issuing and editing).

**`invoices_modifiers-on-a-draft.spec.ts` (7, desktop draft)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The empty box | the draft of a new order is opened | "No discounts or surcharges.", both Add buttons, no sums or problem; one block under the paper headed with the order number and date |
| 2 | Discount of dollars | "$5.50" is typed | the line comes to "−$5.50" (U+2212) with its name; Items $18.00, Order total $12.50, invoice total $12.50; "Everything you typed is kept." |
| 3 | Discount of a percent | "10%" is typed | "−$1.80"; Order total $16.20; invoice total $16.20 |
| 4 | Surcharge of dollars | "2.50" is typed | "$2.50" with no sign; Order total $20.50 |
| 5 | Remove a line | the first of two lines is removed | the other remains; the sums and the invoice total follow |
| 6 | The inspector | a discount and a surcharge are added | the inspector lists "Discount: Loyal customer −$5.00" and "Surcharge: Fuel $2.50" read-only |
| 7 | Kept | the app is opened again and the draft reopened | the same two lines as typed (percent kept as 10), the same sums and total |

**`invoices_modifier-refusals.spec.ts` (5, desktop draft)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | Discount with no name | the name is cleared | the sentence in an alert; Issue disabled, with `DO-…:` and the sentence beside it |
| 2 | Percent not a number | "abc" is typed | "Please check the percent of the discount. Type a number like 7.5, up to one hundred."; Issue waits |
| 3 | Discounts more than the items | $18.01 is typed | "The discounts are more than the items. Please lower them."; figure as typed; Order total = the items; Issue waits |
| 4 | Putting it right | the figure is changed to $5 | the sentence goes; Order total $13.00; Issue free |
| 5 | The limit | ten surcharges are added | "An order can have at most 10 discounts and surcharges."; both Add buttons disabled |

**`invoices_modifiers-on-edit-invoice.spec.ts` (7)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The empty box on Edit invoice | Edit invoice is opened | the empty box under the order |
| 2 | A discount | $5 is typed | "−$5.00"; Items $25.00, Order total $20.00; the order total and the panel total read $20.00 |
| 3 | A wrong line is said, not refused | a discount of $25.01 is typed | the sentence beside the lines; Order total = the items |
| 4 | Issue refused for too much discount | Issue invoice is pressed | `invoice-edit-problem` with `DO-…:` and the sentence; the edit screen stays |
| 5 | An edit of lines only is issued | Issue invoice is pressed with a $5 discount and a $3 surcharge | the invoice total is $23.00 and lists both lines read-only |
| 6 | Issued lines come back | Edit invoice is opened on an invoice issued with lines | the lines as typed; Items $25.00, Order total $22.50; both totals read $22.50 |
| 7 | Change and remove, then issue | the discount is changed to 10%, the surcharge removed, and Issue pressed | the invoice total is $22.50 and lists only the discount ("−$2.50") |

**`invoices_modifiers-on-a-phone-and-by-role.spec.ts` (8)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The phone's box | the draft is opened on a phone | each order card holds its box; no single block under a paper; the empty box |
| 2 | A percent discount on a phone | 10 percent is typed | "−$1.80"; Order total $16.20; invoice total $16.20 |
| 3 | A wrong line on a phone | 101 percent is typed | the percent sentence; Issue waits with `DO-…:` and the sentence |
| 4 | Edit invoice on a phone | Edit invoice is opened | the box in the order card with the lines the invoice was issued with; Items $18.00, Order total $15.50 |
| 5 | Issued, as a manager | the issued invoice is opened | the two lines read-only; no box, no Add button, nothing to type in; total $15.50 |
| 6 | A viewer on the issued invoice | the viewer opens it | the lines read-only; nothing to type in; "You can look at this invoice, but not change it."; total $15.50 |
| 7 | A viewer on a draft | the viewer opens the manager's draft | nothing to type in; "You can look at this invoice, but not change it." |
| 8 | An account admin | the first screen is opened | no Invoices button |

**Added with contract 5.2l (2026-12-25 (a), 12 tests):** the invoice paper and the PDF, the order's History and the seven-year world's seeded invoices. The tests of the 27 above are unchanged: none of them asserted an items-only total on the paper.

**`invoices_modifiers-on-the-paper.spec.ts` (6)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The draft's paper | a draft with a 5% and a 7.5% line and a $2.50 line is opened | rows in turn with `data-kind`, "Early payment (5%)" / "-$1.20" (plain hyphen), "Rush order (7.5%)" / "$1.80", "After-hours delivery" / "$2.50"; the paper total is $27.10 and is the screen's total |
| 2 | A $0.00 line | a discount of $0.00 is typed | the box shows "−$0.00" (U+2212) and the paper draws no row for it; the total is $22.80 |
| 3 | An issued invoice | the invoice is issued with two lines | the same two rows; the paper total is the invoice total |
| 4 | Edit invoice | an amount is changed in the edit box | the paper has no rows of its own (the lines are the boxes inside the order); its total and the panel's follow the typed lines |
| 5 | The phone print page | the invoice's phone paper is opened | the same rows and total |
| 6 | The printed delivery order | the order's paper is opened | no row, and none of the words discount or surcharge, nor the line names |

**`invoices_modifiers-in-the-order-history.spec.ts` (3)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | Lines added at the first issue | an invoice is issued with four lines | "Changed (version 2)" with one detail for each: "Discount added: Loyal customer, $5.00", "Discount added: Early payment, 5%", "Surcharge added: Fuel, $2.50", "Surcharge added: Rush order, 7.5%" |
| 2 | Changed, and an amount made a percent | Edit invoice changes the discount to $3.50 and the surcharge to 8%, and is issued | "Changed (version 3)": "Discount changed: Loyal customer, $5.00 to $3.50", "Surcharge changed: Fuel, $2.50 to 8%"; the sheet does not say the order was edited after printing |
| 3 | A renamed line | the surcharge is renamed "Fuel levy" and the edit issued | "Surcharge removed: Fuel" and "Surcharge added: Fuel levy, $2.50" |

**`invoices_modifiers-in-the-seven-year-world.spec.ts` (3, run only on the seven-year world, skipped on the small one)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The newest draft with three orders | its paper is opened | exactly four rows: "Early payment (5%)", "Regular customer" "-$5.00", "After-hours delivery" "$12.00", "Rush order (7.5%)"; no row for the $0.00 "Goodwill"; the paper total is the screen's |
| 2 | The newest unpaid issued invoice | its paper is opened | "Anniversary (10%)" and "Weekend delivery (5%)" |
| 3 | The newest paid invoice with two orders | its paper is opened | "Volume (2.5%)" and "Special packaging" "$8.50"; no row for the $0.00 "Goodwill" |

**Trimmed on 2026-12-19 (25 tests, against rule 1 of the testing pyramid):** the cases below are proved below the browser and are no longer repeated here. A surcharge worked out as a percent, rounding half up, a discount placed above a surcharge, the default names, and changing the mode emptying the figure; a surcharge with no name, a name capped at 60 characters, an amount that is not a number (for a discount and for a surcharge), three decimals, a percent above 100, two discounts together, a discount of exactly the items, a line with a name and no figure, removing the wrong line, and room again after one line of ten is removed; a surcharge percent, a line with no name on Edit invoice, and removing every line there; a surcharge of dollars, "kept" and the same on a phone, and a paid and a voided invoice read-only. One example of each kind stays.

**Not covered, and why:**
- A draft with several orders (a box for each, headed with its order number): a second order made for the same customer was not on the first order's draft when tried, so a draft with two orders needs the "+ Add DO from another draft…" flow, which is a separate subject.
- A viewer's read-only lines on a draft: the lines of a draft are kept in the manager's working copy and are not on the viewer's computer until the invoice is issued, so a viewer's draft lists none (the test asserts only that there is nothing to type in).
- The "not kept yet" line of `invoice-modifier-saved` (needs the autosave to fail); offline; the "more than 60 characters" sentence (the name box does not take a 61st character, so the browser cannot reach it).
- The PDF file itself: the paper is the page the PDF is made from, so its rows are what is checked; no test reads the bytes of a PDF.
- The small fixed world has no invoice with a line; the three seeded invoices are in the seven-year world only. A world made before contract 2026-12-25 (a) has none either: seed it again.
- The History of a removal in the same test as a rename is one test (3 of the History spec); the other wordings ("Discount removed", "Surcharge added: ..., $12.00", "Surcharge changed ... to ...") are proved below the browser.
