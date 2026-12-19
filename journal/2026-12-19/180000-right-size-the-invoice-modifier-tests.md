# Journal — Right-sizing the invoice-modifier tests against the testing pyramid

**Date**: 2026-12-19
**Task**: Sync the testing pyramid file and contract entries 2026-12-16 (a) and 2026-12-19 (a); review the 52 discount and surcharge tests against rule 1; run Stage 1 once
**Branch**: feat/do-discounts-and-surcharges-invoice-review-ui
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a phone-sized window; the small contract world

## Summary

The shared testing pyramid is Accepted. Its rule 1 says a behaviour is proved at the lowest layer that can show it and a browser test shows that the screen carries a rule once. The 52 end-to-end tests of discounts and surcharges are cut to 27: one example of each kind of line and of refusal stays, with what only the whole shows (ids and words, the minus sign, roles, the phone, keeping, issuing and editing). Stage 1 ran once: 158 passed, 1 failed, 5 skipped in 31.0 minutes. Because Stage 1 was not green, no full-suite gate run was made.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/testing-pyramid.md`, `docs/contract/e2e-contract.md` | New copy of the pyramid file; contract version 2026-12-19 (a); changelog entries 2026-12-16 (a) and 2026-12-19 (a); pointer near the top | Sync with the contract of the application change (branch name only) |
| `docs/01-strategy/README.md` | New section "Which layer proves what" | The pyramid asks for a pointer in the strategy file |
| `tests/004_e2e/invoice-modifiers/` | 52 tests cut to 27 (draft 7, refusals 5, Edit invoice 7, phone and role 8); plan and notes rewritten with the list of what was trimmed | Rule 1 and rule 4 |
| `screenplay/` | Removed `MarkTheInvoicePaid`, three questions, four words, one locator and unused imports that only the trimmed tests used | No dead code |

Trimmed, because the application proves them below the browser: percent of a surcharge, rounding half up, the order of a discount above a surcharge, default names, the mode emptying the figure; a surcharge with no name, a name capped at 60 characters, an amount that is not a number (discount and surcharge), three decimals, a percent above 100, two discounts together, exactly the items, a name with no figure, removing the wrong line, room after a full box; the same kinds on Edit invoice; a surcharge and "kept" on a phone; a paid and a voided invoice read-only.

## Findings

- **To take to the application session:** the set-up of a test (making orders through the screens) takes longer the later it runs in the same world. The customer-lock sanity tests take 9 to 13 seconds when the spec runs alone and 19 to 25 seconds after the three sanity specs that come before it, and the one test that crossed 30 seconds failed in Stage 1 (it passes alone). The full run now takes about two and a half times as long as on 2026-12-13, which fits the same cause. The cost looks like it grows with the amount of data in the world, not with any one screen; measuring it from the bottom (storage and sync, then the worker in a real browser) is the application's side.
- The test is not changed: a longer timeout would hide the growth (rule 7).
- The host had about 1.6 GB of 15.5 GB of memory free when Stage 1 began, so timing may also have been affected by the machine.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check | Pass; 393 tests listed (smoke 10, sanity 122, integration 141, e2e 120) |
| Stage 1: 27 modifier tests, order-to-invoice, rebill-draft, snapshot-at-issue, `002_sanity` (164 tests) | 158 passed, 1 failed, 5 skipped, 31.0 min |
| The failing test, its spec alone | Passed |
| The spec with the three sanity specs before it | 30 passed; per-test time 19 to 25 s |
| Full suite | Not run: Stage 1 was not green |

## Not covered, and why

- Unchanged from the 2026-12-15 entry: drafts with more than one order, a viewer's lines on a draft, a line that is not kept yet, offline, the paper, the PDF and the History line.
- The trimmed cases are covered below the browser by the application and are not covered here.
- Moving the remaining single-rule tests from the end-to-end tier to the sanity tier (rule 4) is not done; it would change the folder that Stage 1 names.

## Next steps

- The application session looks at the growth of set-up time with the size of the world, or tells the test session what is expected.
- Then one full-suite run as the gate, with the counts and the suite time recorded here and in the inventory.
- Merge the application change first, then this branch straight after; delete the branch on merge.
