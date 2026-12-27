# The pull-request gate: inputs and the result it gives

Status: **Accepted (owner, 2026-12-25) for the flow below; the `app-gate` workflow is in `.github/workflows/app-gate.yml` (contract 2026-12-25 (d) and (e)).** It can run once the application repository can build the light test package and the repository variable and secrets named below are set.

## Flow

```
an application pull request asks for the gate -> the application repository's gate workflow (short, never waits for the tests)
    1. builds a light test package, once for this gate run (not the release package; built on demand, never for a push that does not ask)
    2. sets the commit status `playwright/e2e` to pending on the PR head
    3. dispatches this repository's `app-gate` workflow (default branch) with the inputs below
    4. polls the `app-gate` run until it is finished, reads its result, and posts the final `playwright/e2e` status itself
-> `app-gate` (this repository, `workflow_dispatch` only, standard public `ubuntu-latest` runner)
    1. chooses the tests: the Playwright branch with the same name as the app branch if it exists, otherwise main
    2. fetches the light test package of the given application build run, an artifact named `e2e-package` (a short-lived read-only token; never committed, never uploaded as an artifact, never printed), and unpacks it into an empty folder
    3. verifies the package, then starts a fresh isolated test server from it (the same run as `e2e-contract.md` section 1, started with the package's own launcher) and runs the **PR tiers**: the smoke tier and the specs that the matched Playwright branch adds or changes (sanity, integration and e2e); the full suite is not part of the PR gate
    4. classifies the exit code of the tests, prints one notice line with the result and one line of counts, and ends so that the run's conclusion agrees with the result
```

The workflow always runs from this repository's default branch, so an app pull request cannot change the tests that gate it. The environment that holds its credentials (below) accepts runs from `main` only, so a dispatch of another branch's copy of the workflow cannot read them.

**Poll-only.** This repository never writes to the application repository: it holds no token that can post a status or change anything there. Its only credential for the gate is a short-lived read-only token, made at run time by a GitHub App and used to download the package (see `docs/07-ci/cross-repo-auth.md`). The application repository's pipeline finds the run by its title and reads the result.

## Inputs of `app-gate`

Declare exactly these inputs; the dispatch is refused if it sends one that is not listed. All of them are shown on the public run page, so none may carry anything private: no pull request number, no title, no URL.

| Input | Meaning |
|---|---|
| `gate_id` | One id for this gate run, made by the application pipeline (letters, digits and `-`; at most 64). It is the run's title, `gate <gate_id>`, and how the pipeline finds the run again |
| `branch` | The app branch name, used to choose the test branch |
| `sha` | The app commit the gate is for, a label only: this repository does nothing with it |
| `run_id` | The application build run that made the light test package (digits) |

## What the workflow needs

| Need | Detail |
|---|---|
| Environment `e2e-gate` | The job runs in this GitHub environment, restricted to the `main` branch, and the three values below are held in it |
| Variable `APP_CLIENT_ID` and secret `APP_PRIVATE_KEY` | The client ID and private key of a GitHub App that is installed on the application repository only. The workflow makes a token of about an hour from them, for that one repository with **Actions: read** only, and uses it only in `Fetch the package`. Never printed |
| Secret `APP_REPO` | The application repository's `owner/name`. It is a secret only so that the name is not written in this public repository; the workflow masks it before use |
| The package | An artifact named `e2e-package` on the build run `run_id`. Its zip unpacks straight into an empty folder, and that folder is the package root (it holds a `package.json`). The package has no `scripts` and no `node_modules`, so `npm run e2e:serve` does not work in it; it is verified and started with its own two commands (below). Nothing is installed or built on this side |
| Package commands | From the package root: `node dev-scripts/e2e/package.ts --verify .` first, then `node dev-scripts/e2e/run.ts -- <test command>`, which starts the run, runs the command with the variables of `e2e-contract.md` section 3 set, and stops the run |
| Runner | `ubuntu-latest` only. Node 24 on the runner (the application's version); the tests themselves need Node 20 or newer. The whole run has a 20-minute limit; a run that hits it is cancelled and is `error`. The npm download cache and the Playwright browser download are cached (public files only, exact keys). The npm cache is saved only by a successful run; the browser cache is saved right after the install, so a failing run still leaves it. The operating system libraries are installed on every run |
| Settings | Workflow permissions stay `read`; full-length commit SHAs are required for every action the workflow uses (`sha_pinning_required`) |

## The result

The steps of the run are named exactly `Fetch the package`, `Verify the package`, `Run the tests` and `Classify`. `Run the tests` does not decide the result: it records the exit code of `dev-scripts/e2e/run.ts` and carries on (`continue-on-error`), and `Classify` decides.

| Exit code of the tests | Result |
|---|---|
| `0` | `success` |
| `1` (a failing test, or no test found) | `failure` |
| Any other code: `2` (the server did not start), `127` (the test command could not start), or anything else | `error` |
| `Run the tests` did not run (the inputs, the checkout, the install, the app token, `Fetch the package` or `Verify the package` failed), or the run was cancelled, timed out, or was refused because it was not started from `main` | `error` |

`error` means the run itself broke, for example a failed download or a server that did not start, not a failing test.

`Classify` prints one notice line, `gate result: success`, `gate result: failure` or `gate result: error`, and fails unless the result is `success`, so the run's conclusion agrees with it: only a successful run is `success`. The application pipeline posts `playwright/e2e` from the notice line; a finished run without one (cancelled or timed out), or no run with the `gate_id` at all, is `error`.

The counts are one more line at the end of the run's log: `gate counts: passed=<n> failed=<n> skipped=<n> flaky=<n>` (zeros when the run did not get as far as running tests). Status description: counts only, for example `42 passed, 0 failed`. Never test names that quote app internals, never response bodies, never server output. Target link: none. All other output of the tests, the server and the downloads is written to files on the runner and never printed; no trace, video, screenshot, report or package is uploaded.

On GitHub Free the status is **advisory**: nothing blocks the merge button.

## Not this gate

`staging/verified` and `production/deployed` are posted by the separate operations repository after it deploys a candidate, not by this gate.
A post-deploy smoke suite against a candidate or staging address **is undecided and open**: it can use neither a throw-away server nor the
development sign-in, so it needs a different way to sign in and a different way to keep its data apart. Nothing for it is built or promised here.

## Other gate rules (Accepted 2026-12-25)

- **Same-named branches.** A Playwright pull request is gated against the app branch with the same name, or app `main` if there is none; after each merge to `main` in either repository, Playwright `main` runs against app `main` (counts only). The workflow runs only on `workflow_dispatch`, never on `pull_request` or `pull_request_target`; how a Playwright pull request starts its run is still open.
- **Runners and results.** Standard `ubuntu-latest` runners only; results go to a private repository, run folders older than about 90 days are deleted by a scheduled job, and public logs carry counts only.
- **The required status.** The status stays advisory; it is made required only after the gate workflow has run green on `main`.
- **What the PR tiers do not see.** A change to the shared test code (the Screenplay kit) runs the smoke tier and only the specs that changed; the full suite is what proves such a change, and it is not part of this gate.
