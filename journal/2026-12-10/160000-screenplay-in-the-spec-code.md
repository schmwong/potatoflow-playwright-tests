# Journal: Screenplay in the spec code, tiers, HTTP specs as Screenplay

**Date**: 2026-12-10
**Task**: Replace the Gherkin and step-definition design with Screenplay in the spec code, rebuild the tiers, rewrite the HTTP specs as Screenplay specs, and document it.
**Branch**: `feat/running-numbers-and-leases`
**Reporter**: E2E testing session
**Target environment**: Windows 11, Node 24, installed Google Chrome (`E2E_BROWSER_CHANNEL=chrome`), application built and started by its `e2e:serve` harness

## Summary

The earlier scaffold (feature files plus step definitions on playwright-bdd) was rejected in review: the BDD belongs in the spec code. It is
replaced by plain Playwright specs that use `given`/`when`/`then` over tasks and questions, with one When and one Then per test or `test.step`.
All 199 tests were rebuilt in tier folders. A full run through the harness: **150 passed, 0 failed, 49 skipped**; unit specs: **20 passed**.
Of the 49 skips, 47 are signed-in browser tests (no way to enrol a browser as a seeded person) and 2 are `@pending` placeholders.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `features/**`, `steps/**` | Removed; `playwright-bdd` dropped | BDD is in the spec code |
| `screenplay/core`, `bdd`, `fixtures`, `support` | New Actor, interfaces, `given/when/then`, fixtures, data builders | Kit-style Screenplay |
| `screenplay/tasks/<domain>` | One task layer grouped by domain (navigation, view, orders, ticks, timeline, invoices, server) | Replaces the business/technical split |
| `screenplay/interactions`, `ui/locators` | Interactions take locator factories; all selectors in `ui/locators` | Locator policy |
| `screenplay/questions`, `checks` | Self-validating questions composed of atomic checks | Kit symmetry principle |
| `tests/001_smoke` ... `004_e2e`, `000_unit_test` | UI specs by tier and module; HTTP specs in `api` folders, rewritten as Screenplay | Tiers by maturity |
| `playwright.config.ts`, `playwright.unit.config.ts`, `package.json` | `api` and `ui` projects, unit config, tier scripts | Run by tier |
| `scripts/check-structure.mjs` | Locator policy, one describe per file, one When and one Then per test, no `features/` or `steps/` | Keeps the rules enforced |
| `docs/01-strategy`, `03-api-reference`, `05-templates`, `06-report`, per-module plans | Added | Kit documentation set |

## Decisions

- ADR: `docs/adr/2026-12-10/150000-screenplay-in-the-spec-code.md` (supersedes `120000-...`, which is marked Superseded).
- The earlier local commits for the Gherkin design stay in history; they are not rewritten.

## Verification

| Command | Result |
|---------|--------|
| `npm run typecheck` | pass |
| `npm run check` | pass: 199 tests (smoke 10, sanity 72, integration 113, e2e 4); a deliberately bad spec is rejected |
| `npm run test:unit` | 20 passed |
| harness run, `--project=ui` first run | 5 passed; the old HTTP specs were still present then (4 failures were stale paths), superseded by the next row |
| harness run, `--project=api` | 145 passed |
| harness run, full suite (`logs/2026-12-10-rework-full-run1.log`) | 150 passed, 49 skipped, 0 failed |

## Outstanding Items

- **Browser identity** (blocks 47 tests): the contract has no way to make a browser a seeded manager, viewer or admin; proposed `E2E_STORAGE_STATE_<PERSON>`. The signed-in specs have only been type-checked and listed, never run, so their ids and flows may need correction on the first signed-in run. Whether a storage state also carries the app's origin-private storage is unverified.
- There is no "operator" role in the contract (manager, viewer, account_admin); the specs use manager, viewer and admin.
- Draft invoice line edit boxes have no listed test ids; a seed that spans seven years is needed for the scrubber jump; the invoice number has no id on the invoice screen; ids of the order sheet and move dialog are taken from contract text. Two `test.fixme` placeholders hold these.
- The signed-in specs were dropped from the UI role-enforcement checks that need a server refusal; the HTTP specs cover them.
- The contract file's own header still reads the older contract version (application side).

## Next Steps

1. Ask for the browser enrolment item, then run `npm run test:sanity` with the state files set and correct any ids.
2. Add the missing ids and the seven-year seed to the contract, then un-pend the two placeholders.
