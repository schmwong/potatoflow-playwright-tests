# Journal — Screenplay + Gherkin scaffold, tiers, contract 2026-12-10 (d)

**Date**: 2026-12-10
**Task**: Add a Screenplay layer and Gherkin scenarios, sort every test into a tier, and align the browser scenarios with contract version 2026-12-10 (d).
**Branch**: `feat/running-numbers-and-leases`
**Reporter**: E2E testing session
**Target environment**: Windows 11, Node 24, installed Google Chrome (`E2E_BROWSER_CHANNEL=chrome`), application built and started by its `e2e:serve` harness

## Summary

The local contract copy is refreshed to 2026-12-10 (d). A Screenplay framework (`screenplay/`), 9 feature files with 43 scenarios
(`features/`) and their step definitions (`steps/`) are added on `playwright-bdd`, and all 192 tests now carry exactly one tier
tag. A full run through the harness: **150 passed, 0 failed, 42 skipped, 0 flaky** (149 existing + 1 new fresh-browser smoke
scenario). The 42 skips are the signed-in browser scenarios, which cannot run because the contract has no way to enrol a
browser as a seeded person.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Regenerated for 2026-12-10 (d) | Local copy must match the contract |
| `screenplay/**` (new) | Actor, abilities (`BrowseTheWeb`, `CallApi`), tasks, interactions, questions, checks, `ui/targets.ts`, `ui/removed-ids.ts`, `fixtures/` (`Cast`, identities, bdd) | One place for selectors and business steps |
| `features/**`, `steps/**` (new) | 43 scenarios: smoke, sanity (customer lock, cards and targets, headers and slider, account menu), integration (view preferences, role enforcement, pending), e2e (order to invoice) | Coverage of the 2026-12-10 (d) rules |
| `playwright.config.ts`, `package.json`, `tsconfig.json`, `.gitignore` | `bdd` project, tier scripts, `playwright-bdd` pinned, `.features-gen/` ignored | Wire the generator |
| `tests/api-*.spec.ts` | Tier tags added (`@sanity`, `@integration`, `@rbac`) | One tier per test |
| `scripts/check-structure.mjs` (new) | Fails on removed ids outside their list and on tests without exactly one tier tag | Keeps legacy ids out |
| `docs/adr/2026-12-10/120000-…md`, `README.md` | Decision and how to run | Handover |

## Decisions

- ADR: `docs/adr/2026-12-10/120000-screenplay-and-gherkin-on-playwright.md`
- A missing `/favicon.ico` (404) is not counted as a console error; any other failed resource still counts.
- Free cross-customer ticking (2026-12-09 (a)) and the removed ids were audited: none were in the existing tests, so nothing needed removing; the guard keeps it so.

## Verification

| Command | Log file | Result |
|---------|----------|--------|
| `npm run typecheck` | `logs/2026-12-10-typecheck-run3.log` | pass |
| `npm run check` | not logged | pass: 192 tests (smoke 10, sanity 73, integration 105, e2e 4) |
| harness run, `--project=bdd` | `logs/2026-12-10-bdd-run2.log` | 1 passed, 42 skipped, 0 failed |
| harness run, full suite | `logs/2026-12-10-full-run1.log` | 150 passed, 42 skipped, 0 failed |

First bdd run: 1 failed (the favicon 404 above); fixed in the ability, then passed.

## Constraints touched

Public repo: no output text, bodies or auth state are printed or stored; storage state paths come from the environment and
`playwright/.auth/` is ignored. No attribution in any file.

## Outstanding Items

- **Browser identity** (blocks 42 scenarios): the contract has no way to make a browser a seeded manager, viewer or admin. Proposed: `E2E_STORAGE_STATE_<PERSON>` pointing to a stored state file. Whether storage state alone captures what the app keeps in the browser is unverified.
- There is no "operator" role in the contract (roles: manager, viewer, account_admin); the scenarios use manager, viewer and admin.
- Draft invoice line edit boxes in Edit mode have no listed test ids (scenario waits, `@pending`).
- A seed that spans seven years is needed for the scrubber jump scenario (`@pending`).
- How to read `revision_no` from the client is not documented, so the revision-invariance check is not written.
- The invoice number has no listed id on the invoice screen (only on cards).
- Ids in the screen flows (new order sheet, move dialog) are taken from the contract text and not yet seen on a live signed-in screen.
- Known gaps kept as scoped: phone order cards still lead with the DO number; Ruler scrubber slider support.
- The contract file's own header still reads the older contract version (application side).

## Next Steps

1. Ask for the browser enrolment item above, then run `npm run test:sanity` with the state files set and correct any ids.
2. Add the line edit ids and the seven-year seed to the contract, then un-pend those two scenarios.
