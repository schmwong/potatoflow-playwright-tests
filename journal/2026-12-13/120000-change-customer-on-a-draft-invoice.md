# Journal — Change customer on a draft invoice, and one meaning for Billed To, Ordered By and Delivery To

**Date**: 2026-12-13
**Task**: Sync contract entry 2026-12-13 (a), check the existing tests against the changed words, and add tests of Change customer on a plain draft invoice and of the Billed To / Delivery To / Ordered By wording
**Branch**: feat/draft-invoice-rebilling-and-billed-to-wording
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a 390 px phone-sized window, the small contract world

## Summary

The contract now has entry 2026-12-13 (a): on a wide window a manager sees Change customer under Billed To on a plain draft invoice that has an order. Its dialog has the four-row picker with Add New Customer and says what will happen before it is confirmed. Because an invoice never changes customer, the draft is replaced by a new plain draft for the chosen customer, the order moves onto it with its DO number, and the old draft leaves the list. Billed To, Delivery To and Ordered By now each mean one thing, with a helper line under the first two. 14 tests were added and pass; no existing test needed changing.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-13 (a); the Change customer paragraph in 5.5.5; the order-card words in 5.2 and 5.2b; changelog entry | Sync with the contract of the application change (branch name only) |
| `tests/004_e2e/rebill-draft/` | 4 tests, plan and implementation notes | A customer is picked or added; the new draft, its order and total; Back; the Orders list |
| `tests/002_sanity/change-customer/` | 6 tests, plan and implementation notes | Who is offered Change customer; what the dialog says; Cancel |
| `tests/002_sanity/billed-to-wording/` | 4 tests, plan and implementation notes | The two helper lines; the wide and the phone order card |
| `screenplay/` tasks, questions and locators | New: open and answer the dialog, choose or add the customer, confirm or cancel, the draft invoice and wording questions, phone-sized order tasks; the hint, delivery line and rebill locators | Drive and read the new dialog and words |

Contract items used: `invoice-change-customer`, `invoice-rebill-dialog`, `invoice-rebill-title`, `invoice-rebill-lead`, `invoice-rebill-name`, `invoice-rebill-name-option`, `invoice-rebill-add-new`, `invoice-rebill-pick`, `invoice-rebill-ask`, `invoice-rebill-numbers`, `invoice-rebill-confirm`, `invoice-rebill-keep`, `invoice-for`, `invoice-flash`, `invoice-order-link`, `invoice-total`, `invoices-list`, `invoices-item`, `orders-billed`, `orders-delivery`, `billed-hint`, `delivery-to-hint`, `newcustomer-*`.

## Findings

- The contract said a search of this repository found no use of the changed sentences; that held. The existing tests find cards by the customer's name, so none needed changing.
- Typing the draft's own customer in the picker finds no row (only Add New Customer), so the refusal "This draft is already for …" cannot be reached through the screen.
- The customer picked already has a draft of its own, and Change customer makes a new draft for it instead of joining the two, so that customer has two drafts afterwards. The test asserts this because the contract says a new draft is made; a development session may want to confirm it is intended.
- A wide order card's headline holds the customer only; "Billed To" is the card's label.

## Verification

| Run | Result |
|-----|--------|
| Application on the paired branch, clean tree, `npm run uat` not running; rebuilt (build output only) | Pass |
| The 14 new tests, through the harness | 14 passed |
| Full suite | 291 passed, 0 failed, 2 skipped (293 tests), 22.4 min |
| Typecheck, structure check, public-repo scan | Pass |

The recurring setup timeout noted in the previous entry did not occur in this run.

## Not covered, and why

- History's two sentences for the change; offline; a draft with several orders; the printed DO and invoice of the moved order; a phone for Change customer (it is not offered there).
- The phone invoice screen's "Billed To <name>" heading, the refusal "Please choose who is billed.", the refusal for a missing Ordered By name, the section button and History labels.
- The new tests were not run against an older application build, so that they fail without the change is not shown.

## Next steps

- Merge the application change first, then this branch straight after.
