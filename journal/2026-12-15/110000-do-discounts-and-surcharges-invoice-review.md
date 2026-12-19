# Journal — Discounts and surcharges on a draft invoice and on Edit invoice

**Date**: 2026-12-15
**Task**: Sync contract entry 2026-12-14 (a) (section 5.2k) and add tests of discounts and surcharges per order on a draft invoice and on Edit invoice, on a desktop and a phone, and by role
**Branch**: feat/do-discounts-and-surcharges-invoice-review-ui
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a phone-sized window; the small contract world

## Summary

The contract now has entry 2026-12-14 (a). A manager can add discounts and surcharges (a fixed amount or a percent) to each order on a draft invoice and on Edit invoice. Lines are kept as they are typed, the order total follows, a discount shows with a true minus sign, refusals have fixed wording, and a viewer or any non-draft invoice shows the lines read only. There are 52 new end-to-end tests of this. The new tests pass; the full suite is not green against this application branch because of a problem in older tests described under Findings.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-14 (a); new section 5.2k; changelog entry | Sync with the contract of the application change (branch name only) |
| `tests/004_e2e/invoice-modifiers/` | 52 tests, plan and notes | A draft invoice (fixed and percent lines, the minus sign, items and total, the saved line, removing lines), the refusals and the ten-line cap, Edit invoice (add, change, remove, refusal, issue), a phone, a paid and a voided invoice, a viewer, an account admin |
| `screenplay/` | New: invoice-modifier locators, words, tasks and questions; `MarkTheInvoicePaid` | Selectors and wording stay in the kit; the specs read as steps |

Contract items used: `invoice-modifiers`, `invoice-modifier-order`, `invoice-modifier-section`, `invoice-modifier-row`, `invoice-modifier-kind-<i>`, `-name-<i>`, `-mode-<i>`, `-value-<i>`, `-amount-<i>`, `-remove-<i>`, `-add-discount`, `-add-surcharge`, `-none`, `-full`, `-problem`, `-items`, `-total`, `invoice-modifier-saved`, `invoice-issue-blocked`, the `invoice-edit-modifier-*` set, `invoice-edit-problem`, `invoice-order-modifier`, `invoice-view-only`.

## Findings

- **To take to the application session:** in older tests that submit a second order for a customer who already exists, the first press of **Submit order** sometimes does nothing: the press reaches the button, no refusal is shown, and a second press saves the order at once. The press that fails comes right after the price field loses focus. Observed against this branch only; the previous full run against the previous branch had no such failure. It is not yet known whether the cause is in the app or in timing, so no test was changed to hide it.
- After an older test times out while the admin browser is signed in, later tests that enrol the admin browser are refused with `ADMIN_EXISTS`, so the failures run on to the end of the suite. This follows from the finding above and is not a separate problem.
- The name box of a modifier line holds 60 characters and cannot take more, so the "more than 60 characters" sentence cannot be reached in a browser; a test asserts that the box keeps 60 characters and shows no refusal.
- Phone invoice cards carry no `data-stage`, so a phone finds its invoice by the billed-to name.
- A viewer on a draft invoice sees no lines (the staged lines belong to the manager's working copy); a viewer on an issued invoice sees them read only.

## Verification

| Run | Result |
|-----|--------|
| Application on the paired branch, rebuilt (build output only) | Pass |
| New tests, small world, run on their own | 52 passed |
| Full suite, small world, first run | 389 passed, 16 failed, 13 skipped (418 tests), 1.6 h; all 52 new tests passed |
| Full suite, small world, second and third runs | 387 passed, 18 failed, 13 skipped each; 17 and 18 failures in older tests (second run none of the new tests; third run 1 new test, from the enrolment refusal) |
| A failing older test, run alone | Passed |
| Typecheck, structure check, unit specs | Pass; pass; 19 passed |

## Not covered, and why

- Drafts with more than one order and their per-order headings; a viewer's lines on a draft (the viewer does not see them); a line that is not kept yet; going offline while typing; the paper, the PDF and the History line of an invoice with lines.
- The seven-year world (these tests use new orders in the small world).

## Next steps

- The application session looks at the first press of **Submit order** after editing a price (the finding above), or tells the test session what the app is meant to do there.
- Merge the application change first, then this branch straight after; delete the branch on merge.
