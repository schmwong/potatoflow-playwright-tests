# Journal — Sync of contract 2026-12-25 (b) and (c)

**Date**: 2026-12-25
**Task**: Bring this repository's copy of the contract up to 2026-12-25 (c): the Edit invoice paper correction and the new pull-request gate file
**Branch**: docs/sync-contract-2026-12-25-b-and-c
**Reporter**: E2E testing session
**Target environment**: documentation only; no test run

## Summary

Two documentation updates of the application's contract were synced. No id, word or behaviour changed and no test needed changing.

## Findings

- **(b) Edit invoice paper:** section 5.2l no longer says the modifier rows are drawn wherever the paper is drawn. On Edit invoice (desktop) the editable boxes replace the order's table, so there is no `invoice-paper-modifier` row there and only `invoice-paper-total` follows what is typed. This is what the 2026-12-25 tests already assert (the total, not rows), so they are unchanged.
- **(c) Pull-request gate:** new `docs/contract/pr-gate.md`, with a pointer in the contract's opening and in the strategy file. It records the accepted flow and its four inputs, the single status `playwright/e2e` (counts only), the PR tiers (the smoke tier and the specs the matched branch adds or changes; no full suite), same-named branch matching (application `main` when there is none) with a post-merge `main` against `main` run, standard `ubuntu-latest` runners only, and the status staying advisory until the gate has run green on `main`. The workflows are not written yet.
- Decision-record numbers and the names of private workflows were left out of the public copy.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check (405 tests), unit specs (19), component list | pass; pass; 19 passed; unchanged |
| Public scan | pass |

## Not covered, and why

- No test run: the change is documentation only.

## Next steps

- Writing the `app-gate` workflow is a separate change once the application repository can build the light test package; how a Playwright pull request starts its own run is still open in the contract.
