# Journal — The pull-request gate workflow and contract 2026-12-25 (d) and (e)

**Date**: 2026-12-26
**Task**: Make the pull-request gate poll-only in the contract and add the `app-gate` workflow
**Branch**: docs/pr-gate-poll-only-workflow
**Reporter**: E2E testing session
**Target environment**: no application run; the workflow has not run

## Summary

Contract 2026-12-25 (d) and (e) and the `app-gate` workflow were added, and the repository setting that requires full commit SHAs for actions was turned on. No test changed.

## Findings

- **Contract (d):** `docs/contract/pr-gate.md` now describes the poll-only flow: the application pipeline dispatches the run with a new input `gate_id`, polls it and posts `playwright/e2e` itself; this repository holds no write secret. The wording that only the application repository can start a run, and that this repository never receives server code, was in `e2e-contract.md` section 1 and "What a run is given" (this repository has no separate server-and-seed file); it now says the gate downloads a package at run time, held only on the runner. A dangling pointer to that file in `pr-gate.md` was replaced.
- **Inputs:** `gate_id` (letters, digits and `-`), `branch`, `sha` (a label) and `run_id`. `pr` was dropped because inputs are shown on the public run page.
- **Workflow:** `workflow_dispatch` only, `ubuntu-latest`, read-only permissions, inputs through `env:` and checked, actions pinned by full SHA, package fetched with a read-only token and verified, smoke plus added or changed specs, one worker, no retries, output in files, one counts line, nothing uploaded.
- **Contract (e):** the artifact is `e2e-package`, unpacked into an empty folder that is the package root; the package is verified and started with its own two commands, not `npm run e2e:serve`; the steps are named `Fetch the package`, `Verify the package`, `Run the tests` and `Classify`. `Run the tests` records its exit code and carries on; `Classify` maps it (0 success, 1 failure, anything else or a skipped `Run the tests` error), prints one notice line and fails unless the result is success.
- **Setting:** full-SHA pinning is now required for actions in this repository.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check (405 tests), unit specs (19), component list | pass; pass; 19 passed; unchanged |
| Workflow file | parses; every action is pinned; its shell steps were dry-run with stand-in commands for a pass, a test failure, a server that would not start, a command that could not start, a failed download, a package without a root and a failed verify |
| Public scan | pass |
| The workflow itself on GitHub | not run: it needs the package secrets and an application build run |

## Not covered, and why

- No real gate run: the application side has to produce the package and the secrets must be set first. The package layout is as the application side specified it (contract (e)); the first real run will confirm it.

## Decisions

ADR: docs/adr/2026-12-26/003445-gate-application-pull-requests-with-a-poll-only-workflow.md

## Next steps

- Set the two repository secrets, then dispatch one run by hand against a real package and check the notice line, the counts line and the outcome mapping.
- After a green run on `main`, consider making the status required (the contract says this comes later).
