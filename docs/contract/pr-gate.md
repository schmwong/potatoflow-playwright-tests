# The pull-request gate: inputs and the status it reports

Status: **Accepted (owner, 2026-12-25) for the flow below; the workflows are not written yet.** They are written once the application repository can build the light test package.

## Flow

```
an application pull request asks for the gate -> the application repository's gate workflow (short, never waits)
    1. builds a light test package, once for this gate run (not the release package; built on demand, never for a push that does not ask)
    2. sets the commit status `playwright/e2e` to pending on the PR head
    3. dispatches the Playwright repository's `app-gate` workflow (default branch) with the inputs below
    4. exits
-> `app-gate` (this repository, `workflow_dispatch` only, standard public runner)
    1. chooses the tests: the Playwright branch with the same name as the app branch if it exists, otherwise main
    2. fetches the packaged app of the given application build run (read-only token; never committed, never uploaded as an artifact)
    3. starts a fresh isolated test server from it (see `test-server-and-seed.md`) and runs the **PR tiers**: the smoke tier and the specs that the matched Playwright branch adds or changes (sanity and integration); the full suite is not part of the PR gate
    4. posts the final status to the app commit, `if: always()` so a crash reports `error`
```

The workflow always runs from this repository's default branch, so an app pull request cannot change the tests that gate it.

## Inputs of `app-gate`

| Input | Meaning |
|---|---|
| `sha` | The commit the status is posted on |
| `pr` | The pull request number (for the run's title only) |
| `branch` | The app branch name, used to choose the test branch |
| `run_id` | The application build run that made the package |

## The status

| Field | Value |
|---|---|
| Context | `playwright/e2e` |
| States | `pending`, `success`, `failure`, `error` (`error` means the run itself broke, for example a crash or a failed download, not a failing test) |
| Description | Counts only, for example `42 passed, 0 failed`. Never test names that quote app internals, never response bodies, never server output |
| Target link | None |

On GitHub Free the status is **advisory**: nothing blocks the merge button.

## Not this gate

`staging/verified` and `production/deployed` are posted by the separate operations repository after it deploys a candidate, not by this gate.
A post-deploy smoke suite against a candidate or staging address **is undecided and open**: it can use neither a throw-away server nor the
development sign-in, so it needs a different way to sign in and a different way to keep its data apart. Nothing for it is built or promised here.

## Other gate rules (Accepted 2026-12-25)

- **Same-named branches.** A Playwright pull request is gated against the app branch with the same name, or app `main` if there is none; after each merge to `main` in either repository, Playwright `main` runs against app `main` (counts only). The workflows run only on `workflow_dispatch`; how a Playwright pull request starts its run is still open.
- **Runners and results.** Standard `ubuntu-latest` runners only; results go to a private repository, run folders older than about 90 days are deleted by a scheduled job, and public logs carry counts only.
- **The required status.** The status stays advisory; it is made required only after the gate workflow has run green on `main`.
