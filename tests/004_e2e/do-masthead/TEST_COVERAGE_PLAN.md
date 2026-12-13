# The masthead on the delivery order: test coverage plan

**Suite:** E2E (`tests/004_e2e/do-masthead/`)  **Source:** contract 5.2j (2026-12-13 (c)), with 5.2i for making a masthead and 5.2a for the sheet and the paper view
**Test cases:** 22  **Fixtures:** `manager`, `viewer`, `admin`  **Updated:** 2026-12-13

A customer's masthead (a main contractor profile) now reaches the order. On the wide sheet a Masthead choice sits under Billed To and follows it until it is picked by hand; the head of the paper is the masthead, live and read only; on a main contractor's paper nothing of our own name is printed and Ordered By prints only when other names are typed. A phone has one read-only line; a viewer opens the paper view. Each test makes a customer and a masthead of its own through the screens (online); `Acme Trading` and `Beta Foods` are seed customers with no masthead and are only picked.

**`orders_masthead-on-the-sheet.spec.ts` (16): the sheet of a wide window (manager)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | The masthead is on the paper | a new order is started for a main contractor | its heading and address are the head of the paper (`data-source` contractor), Billed To is marked (`data-accent`), the note says nothing of our own name is printed, the choice shows it |
| 2 | UEN line and logo | the same, with a logo and a UEN | "UEN <number>" and the logo are on the paper |
| 3 | The choice | a new order is started for a customer with no masthead | the choice lists Our letterhead first and the masthead made |
| 4 | It follows Billed To | a customer with no masthead is picked after the main contractor | the choice shows Our letterhead with its note, Billed To is not marked, no link back |
| 5 | A hand pick | the masthead is picked by hand for a customer with none | it is on the paper, and "Use this customer's masthead" is offered |
| 6 | A hand pick is dropped | Billed To changes to another customer with none | the choice shows Our letterhead again, no link back |
| 7 | Use this customer's masthead | the link is pressed after Our letterhead was picked by hand | the customer's masthead is on the paper, no link |
| 8 | Our letterhead (account admin saves one) | Our letterhead is picked for a main contractor | the paper's head is ours (`data-source` ours), the note says the order uses our own letterhead, Billed To is not marked |
| 9 | Nothing of our name | a main contractor is picked (our letterhead saved) | the paper is the masthead's and our business name is nowhere on the sheet |
| 10 | Ordered By note | a new order for a main contractor is opened | "Not printed while it is the same as Billed To, because the masthead already names them. Type different names to print them." |
| 11 | Other names | other names are typed under Ordered By | the note is gone |
| 12 | A saved order | an order for a main contractor is submitted | the sheet names the masthead in words with no choice, the head is its heading, Print is enabled |
| 13 | A hand pick is saved | Our letterhead is picked on a saved order, Done is pressed, the order is opened again | it names Our letterhead |
| 14 | An older version | the masthead is edited (new heading) after an order was saved; the order is opened | the order's head is still the heading it was saved with |
| 15 | The newest version | the masthead is edited; a new order is started | the head is the new heading |
| 16 | Locked order | the order's invoice is issued and the order is opened | the locked sheet names the masthead in words and carries its head |

**`orders_masthead-on-the-paper-the-phone-and-a-viewer.spec.ts` (6): the paper view, the phone and a viewer**

| # | Test | When | Then |
|---|------|------|------|
| 17 | Paper, Ordered By the same | the paper of a main contractor order is opened on a phone | the head is the masthead, Print is enabled, no choice, no Ordered By box |
| 18 | Paper, other names | the order was written with names under Ordered By | the paper prints them under Ordered By |
| 19 | Our own paper | the paper of an order for a customer with none is opened (our letterhead saved) | the head is ours and Ordered By prints the customer's name as before |
| 20 | Phone line (main contractor) | the phone form is opened for a main contractor | "Masthead: <name>" (`data-masthead` contractor), no selector |
| 21 | Phone line (none) | the phone form is opened for a seed customer | "Uses our letterhead" (`data-masthead` ours), no selector |
| 22 | A viewer | a viewer opens the order the manager submitted | the paper view with the masthead's head, Print enabled, no choice, no Ordered By box |

**Not covered, and why:**
- **A masthead that has not reached the computer** (`sheet-masthead-missing`, `masthead-waiting`, `print-masthead-missing`, Print disabled, and the refusal "This customer's masthead has not reached this computer yet. Please try again after the next sync."): the contract gives no way to put a computer in that state (the shape of what a pull carries is not part of it), so a test cannot make it happen. To be covered once the contract names a way.
- A viewer's `sheet-masthead-name`: a viewer lands on the paper view, not the sheet (see the journal); the same words are covered for a manager's locked order (test 16).
- Offline picks; the Order again copy (it follows Billed To); JPEG, WebP, SVG logos on the paper; the phone's `waiting` line; printing to paper; the History line of a changed masthead.
