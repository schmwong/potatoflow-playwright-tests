# Journal — A paper keeps the customer it was written with

**Date**: 2026-12-11
**Task**: Add contract 2026-12-11 (h) and end-to-end tests that a printed order and a printed invoice keep the customer they were written with
**Branch**: feat/customer-snapshot-at-issue
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a 390 px window, the small contract world

## Summary

After a customer is edited, a printed delivery order shows the names it was saved with and a printed invoice shows the billed customer as they were when it was
issued; the Customers and invoice screens show the new details. The one visible sentence under `customer-helper` changed. The contract was updated (version
(h), a paragraph in 5.2e, a changelog entry) and 5 end-to-end tests were added. The full suite passes.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version (h); the new helper sentence; "A paper keeps the customer it was written with" and "Seeing a paper in a contract run" in 5.2e; changelog entry | The contract entry for the paired change |
| `screenplay/questions/customers/TheCustomerForm.ts` | New helper sentence | Asserted by every test that checks the form's words |
| `tests/004_e2e/snapshot-at-issue/` (5) | New spec | The behaviour |
| `screenplay/tasks/letterhead/`, `tasks/papers/`, `tasks/customers/ChangeTheCustomer.ts`, `tasks/invoices/IssueTheDraftInvoiceOf.ts`, `tasks/orders/RewriteTheOrder.ts`, `interactions/ResizeWindow.ts`, `questions/papers/`, `ui/locators/papers.ts` | New tasks, questions and locators | Save a letterhead, read the two paper views |
| `screenplay/abilities/BrowseTheWeb.ts` | `startAfresh` puts back the page's first window size | A test now resizes the worker's page |

Contract items used: `open-letterhead`, `letterhead-businessName`, `letterhead-address`, `letterhead-save`, `letterhead-result-saved`, `print-do`, `customer-copy`,
`paper-delivery-to`, `paper-ordered-by`, `print-invoice`, `invoice-paper`, `invoice-paper-bill-to`, `invoice-print`, `orders-print`, `invoice-for`, `customers-flash`.

## Findings

- **No paper is drawn without a letterhead**, and a contract run has none, so a reprint cannot be read until the account admin saves one. The tests do that through
  the screens; it stays for the rest of the run, so the spec sits in the last project.
- **The contract named the letterhead's name box `letterhead-name`**; the box is `letterhead-businessName`. The contract now says so.
- **The served build was stale again** and was rebuilt (build output only).
- **Possible gap for the development session:** on a wide window the order sheet's own printed copy shows Ordered By as the customer's new name (Same as Billed To),
  while `print-do` shows the old one. No test asserts either.
- A phone card of an order or invoice reads the customer's current name, so tests find it by the new name.

## Verification

| Run | Result |
|-----|--------|
| New spec, through the harness, against the paired application branch (rebuilt) | 5 passed |
| Full suite, same | 252 passed, 0 failed, 2 skipped (254 tests), 16.1 min |
| Typecheck, structure check | Pass (254 tests listed) |

## Not covered, and why

- A second invoice issued after the edit; a Delivery To written by hand; papers made before the change.
- The new tests were not run against an older application build, so that they fail without the change is not shown.

## Next steps

- Merge the application change first, then this branch straight after.
- Have the development session look at the wide-window printed copy.
