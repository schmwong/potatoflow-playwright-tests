# Journal — Main contractor profiles (mastheads) on the Customers screen, and the shared logo picker

**Date**: 2026-12-13
**Task**: Sync contract entry 2026-12-13 (b), check the existing Letterhead tests against the changed logo copy, and add tests of mastheads on the Customers screen and of the shared logo picker
**Branch**: feat/main-contractor-profiles-screens-and-logo-picker
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

The contract now has entry 2026-12-13 (b). A manager can make, attach, switch, edit and detach a masthead (a main contractor profile) on a customer's page. The Customers list has an All / Main contractors filter and a "Masthead" tag, the first screen has "Main contractor profiles", and the Billed To type-ahead marks customers that have a masthead. The Letterhead editor and the masthead form share one logo picker with new helper copy, five accepted kinds of picture and plain refusal sentences. 38 tests were added (12 sanity, 26 end to end) and pass. No existing Letterhead test asserted the old helper copy or file list, so none needed changing.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-13 (b); new section 5.2i; the first-screen row, the Letterhead row, and the Customers filter and tag rows in 5.2h; changelog entry | Sync with the contract of the application change (branch name only) |
| `tests/002_sanity/logo-picker/` | 4 tests, plan and notes | Helper line and file kinds; the two refusals that need no opening; a PNG made ready (account admin) |
| `tests/002_sanity/main-contractor-filter/` | 8 tests, plan and notes | The first-screen entry by role; the pills; the entry opens Main contractors; the empty sentence; All |
| `tests/004_e2e/main-contractor-profiles/` | 26 tests, plan and notes | The Masthead part (make with a logo, attach, choose another, edit, detach); the form and its refusals; SVG drawn without its script; the filter, tags, Billed To and Delivery To type-aheads; a viewer |
| `screenplay/` | New: `ChooseFile`; masthead and logo tasks; masthead, form, logo and main-contractor questions; locators; in-memory pictures and a masthead builder | Drive and read the new screens |

Contract items used: `centre-main-contractors`, `customers-filter*`, `customers-none`, `customers-item-masthead-tag`, `customer-details-masthead-tag`, `picker-masthead-tag`, `customer-masthead*`, `masthead-choose*`, `masthead-form*`, `letterhead-logo-hint`, `letterhead-logo-preparing`, `letterhead-logo-file`, `letterhead-logo-problem`.

## Findings

- The picker gives a picture about half a second to be made ready and otherwise says "That picture took too long to prepare. Please choose a smaller one." On this computer, under load, a plain SVG hit that in about 1 run in 8. The task that chooses a logo chooses the same picture again, up to three times, only when that sentence shows. A development session may want to look at the limit for slow devices.
- A viewer sees a masthead the manager has just made after reopening the app; no extra wait was needed.
- The empty-state test ("No customer has a masthead yet.") relies on no masthead existing earlier in the run; it is to be changed when mastheads are seeded.

## Verification

| Run | Result |
|-----|--------|
| Application on the paired branch, clean tree, `npm run uat` not running; rebuilt (build output only) | Pass |
| The 38 new tests, through the harness | 37 passed, 1 timing failure (see Findings); after the retry in the logo task, the SVG tests passed 12 of 12 in a repeat run |
| Full suite | 329 passed, 0 failed, 2 skipped (331 tests), 29.2 min |
| Typecheck, structure check | Pass |

## Not covered, and why

- The printed delivery order (a later application change); offline attach, choose another and detach (the run is online).
- JPEG, WebP and BMP logos; the refusals for too many pixels, a drawing that is too complicated, a picture that cannot be opened, and one over about 100 KB.
- "Needs internet. Nothing was changed.", "The <box> was not accepted. …", and the sentences about a masthead that has not reached this computer.
- That an SVG's outside reference makes no request (only that its script did not run); the phone layout.

## Next steps

- Merge the application change first, then this branch straight after.
