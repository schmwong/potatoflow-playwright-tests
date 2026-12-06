# Journal — Contract refresh to 2026-12-06 and HTTP coverage of the new routes

**Date**: 2026-12-06
**Task**: Audit the 51 existing tests against the 2026-12-06 contract, refresh the local contract copy, and add the HTTP-only tests for the routes the new screens call.
**Branch**: `feat/running-numbers-and-leases` (the application branch has the same name)
**Reporter**: E2E testing session
**Target environment**: Windows 11, Node 24, installed Google Chrome (`E2E_BROWSER_CHANNEL=chrome`), application built and started by its `e2e:serve` harness

## Summary

The local contract copy is refreshed to contract version 2026-12-06. The 51 existing tests all passed against the rebuilt
application; the only outdated part was the hard-coded seeded numbers in `api-contract.spec.ts`, which now come from the seed
summary. Three new HTTP specs cover role gating, the issuer settings, tiers, review/open and Already Paid refusals. The suite
went from 51 to **149 tests (145 api, 4 ui)**. Four consecutive full runs through the harness each passed **149 of 149, 0 failed,
0 skipped, 0 flaky** (no retries; `retries` is 0). All browser coverage for the new screens stays blocked (see Outstanding Items).

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Regenerated for contract version 2026-12-06: starting a run, seed and reset, seeded world, HTTP routes (new "Routes the screens call"), screens, changelog | Local copy must match the contract |
| `tests/api-contract.spec.ts` | Seeded orders are found in `E2E_SEED_SUMMARY` by receiver, billed party and invoice state; numbers are checked by pattern (`DO-`, `INV-`), unique, and the issued invoice number must equal the one on the issued order | The 6-digit running numbers make literals outdated |
| `tests/support/routes.ts` (new) | One list of the new route paths | Shared by the new specs |
| `tests/support/api.ts` | `expectRefusal` (business refusal with its listed status and code) and `expectRefused` (400 or 422 where the contract does not say which) | New routes answer `{ ok: false, code }` |
| `tests/api-new-routes-access.spec.ts` (new, 57 tests) | Role gating for every new route, turned away without or with another person's device, non-JSON body is `BAD_REQUEST`, wrong method is `METHOD_NOT_ALLOWED` | Contract section 4, "Who may call" |
| `tests/api-issuer.spec.ts` (new, 23 tests) | Admin issuer read, claim, assign, revoke, decide, "Require online" policy, claim window limits, tiers read and block size set | Contract section 4 |
| `tests/api-payments-and-review.spec.ts` (new, 18 tests) | Manager `review/open`; Already Paid refusals: wrong role, bad way of paying, moved revision, unknown order, unreadable bodies | Contract section 4 |

Each state-changing test puts the settings back as it found them.

## Audit of the existing 51 tests

| Area | Result |
|------|--------|
| 47 api tests | Pass unchanged except the seeded-number literals, now read from the summary |
| 4 ui tests | Pass unchanged (a fresh browser in a contract run still shows only the set-up screen) |
| New number format, 4-pill filters, Already Paid dialogs | Not reachable by the existing tests; they need a browser that is a seeded person |

## Findings for the user

- **Build command**: the contract says `npm run build`, which runs a `prebuild` step first. This machine has npm `ignore-scripts=true`, so `prebuild` was skipped and the build was stale until it was run with `--ignore-scripts=false`. `build:core:dev` is not in the contract and was not needed.
- **Contract gaps (for the development session)**:
  - The claim rules are not written down. The tests assert the owner's rule as observed: nobody has ever held the role, a manager's claim is granted at once (`GRANTED`); the holder claiming again is `ALREADY_HOLDER`; a claim while someone holds it, or after an admin revoke, is `WAITING`; a second claim while one waits is `409 STALE_VIEW`; "Require online" makes a claim `403 NOT_ALLOWED`. These are labelled "owner's rule" in the tests; please state them in the contract.
  - `paymentMode` with different letter case (`PayNow`) answers 400 where the contract implies `INVALID`. Not asserted.
  - `review/resolve` is listed, but its order of checks and the form of `itemId` are not stated, so it is not tested.
  - Some of the application's contract source files still carried private names (decision ids, a private docs path, table and migration names, internal script paths). They were removed from this copy by a repeatable script and checked afterwards. The application side should fix its source files so the next refresh flows through clean.
  - Stale header and status labels remain in the application's contract files.

## Decisions

- HTTP only for Part 2: the browser needs the contract's section 2 "Missing" piece (a browser that can become a seeded person). The user will do a live pass first and then decide whether to relax it.
- Tests that depend on the claim rules are serial and ordered; the "Require online" test runs after a revoke so nobody holds the role.
- Where the contract does not say whether a bad value is 400 or 422, `expectRefused` accepts either and still requires `ok` not true and no technical wording.
- Response bodies are never printed (ground rule 4).

## Verification

| Command | Log file | Result |
|---------|----------|--------|
| application build with scripts enabled (two runs) | `logs/2026-12-06-app-build-run1.log`, `-run2.log` | ok |
| 51 existing tests against the rebuilt application | `logs/2026-12-06-baseline-run1.log`, `-run2.log` | 51 passed |
| `tsc --noEmit` | `logs/2026-12-06-typecheck-run2.log` | pass |
| full suite via `e2e:serve`, four runs | `logs/2026-12-06-full-run1.log` to `-run4.log` | 149 passed each; 27.5 s, 24.9 s, 23.9 s, 26.1 s; 0 failed, 0 skipped, 0 flaky |
| mutation check: two expectations deliberately flipped, then restored | `logs/2026-12-06-mutation-check-run1.log` | 3 tests failed as intended, so the assertions can fail |
| `sh scripts/check-public.sh` | `logs/2026-12-06-check-public-run1.log` | no findings |
| `git diff --check`, line endings of new and changed files | console | clean, LF only |

## Constraints touched

- Public repository: no response bodies, traces or log content recorded here; `logs/` stays local.
- Black box: only the contract files the user named were read; the application was built and run through its harness, not modified.
- `main` untouched; nothing committed yet. A separate local branch `docs/flakiness-check-journal` holds the 2026-11-23 flakiness entry (not pushed).

## Outstanding Items

- **No browser tests for the new screens**: settings and the issuer screen, review banner, 4 pills, History timeline, Already Paid dialogs, exact-digit search.
- **Offline cases need a client that can be offline, or a push route, neither of which is in the contract**: `DO-TEMP` numbers and renumbering after sync, the double-issue conflict and its review.
- A successful Already Paid needs the revision the person looked at, which a test cannot read; only refusals are covered.
- The remote branches `test/initial-ui-specs` and `docs/e2e-ui-contract` still exist on origin.

## Next Steps

1. Review and commit by subject: contract refresh, helpers (`routes.ts`, `api.ts`), seed-literal cleanup, the three new specs, this journal. The pre-commit scan is slow on this machine; wait for it.
2. Merge the application PR first, then this one straight after; delete the branch on merge.
3. After the live `npm run uat` pass, decide whether to relax section 2 browser enrollment, then write the browser specs and the offline cases.
4. Take the contract gaps above to the development session.
5. Decide what to do with `docs/flakiness-check-journal` (push as its own small PR, or drop).
