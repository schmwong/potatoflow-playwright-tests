# The pull-request gate: inputs and the status it reports

Status: **Accepted (owner, 2026-12-25), polling version (the public run never writes to the application repository).** The application repository's gate workflow (with the light test package it builds) and this repository's `app-gate` workflow (`.github/workflows/app-gate.yml`) are on `main` and have run green. Contract 2026-12-25 (d) and (e), 2026-12-26 (a), 2026-12-27 (a).

## Flow

```
an application pull request asks for the gate -> the application repository's gate workflow (it waits: it polls the public run)
    1. builds a light test package, once for this gate run (not the release package; never for a push that does not ask).
       The package is an artifact of this very run, so `run_id` below is the run id of the application's gate run
    2. sets the commit status `playwright/e2e` to pending on the PR head (with the run's own GITHUB_TOKEN, statuses: write)
    3. dispatches this repository's `app-gate` workflow (default branch) with the inputs below
    4. polls the public `app-gate` run until it ends or a time limit passes, reads its result, and sets the final status
       (success | failure | error), `if: always()`, so a crash or a time limit reports `error`
-> `app-gate` (this repository, `workflow_dispatch` only, standard public `ubuntu-latest` runner)
    1. chooses the tests: the Playwright branch with the same name as the app branch if it exists, otherwise main
    2. fetches the light test package of the given application build run, an artifact named `e2e-package` (a short-lived read-only token; never committed, never uploaded as an artifact, never printed), and unpacks it into an empty folder
    3. verifies the package, then starts a fresh isolated test server from it (the same run as `e2e-contract.md` section 1, started with the package's own launcher) and runs the **PR tiers**: the smoke tier and the specs that the matched Playwright branch adds or changes (sanity, integration and e2e); the full suite is not part of the PR gate
    4. classifies the exit code of the tests, prints one notice line with the result and one line of counts, and ends with one `Classify` step so that the run's conclusion agrees with the result. That, and the run's own conclusion, is what the application run reads
```

**Reporting is by polling only.** The public workflow holds no token that can write to the application repository and posts no status: the application pipeline reads the public run's result and posts the status itself. Its only credential for the gate is a short-lived read-only token, made at run time by a GitHub App and used to download the package (see `docs/07-ci/cross-repo-auth.md`).

The workflow always runs from this repository's default branch, so an app pull request cannot change the tests that gate it. It is started by `workflow_dispatch` only: there is no `push` or `pull_request` trigger on this repository's workflows, so a Playwright pull request is gated by dispatching `app-gate` (by hand, or by the application's gate run for the same-named application branch).

The application's gate workflow is also started by hand, from the application repository's `main` (the workflow file always comes from `main`, so a branch cannot change the gate that tests it), naming the branch and the full commit to gate. Its job runs in an environment named `e2e-gate`, and so must this repository's `app-gate` job (the environment is restricted to `main` here, so a dispatch of another branch's copy of the workflow cannot read its credentials); each environment holds one GitHub App's client ID (a variable) and private key (a secret).

## Inputs of `app-gate`

Declare exactly these inputs; the dispatch is refused if it sends one that is not listed. All of them are shown on the public run page, so none may carry anything private: no pull request number, no title, no URL.

| Input | Meaning |
|---|---|
| `gate_id` | A unique id made by the application's gate run (letters, digits and `-` only; at most 64). It is part of the run's title, `gate <gate_id>` (`run-name`), so the poller can find the run it started, because a dispatch does not say which run it made |
| `branch` | The app branch name, used to choose the test branch |
| `sha` | The app commit being gated. **A label only**: it may be shown in the run, but nothing is fetched, checked out or written with it |
| `run_id` | The application's gate run that made the package (digits): the artifact `e2e-package` of that run |

**There is no `pr` input.** The application repository is private, and a pull request number on a public run page would tell a reader which private pull request the run belongs to (decided 2026-12-25). The application's gate run knows its own pull request; the public run never needs it.

## What the workflow needs

| Need | Detail |
|---|---|
| Environment `e2e-gate` | The job runs in this GitHub environment, restricted to the `main` branch, and the three values below are held in it |
| Variable `APP_CLIENT_ID` and secret `APP_PRIVATE_KEY` | The client ID and private key of a GitHub App that is installed on the application repository only. The workflow makes a token of about an hour from them, for that one repository with **Actions: read** only, and uses it only in `Fetch the package`. Never printed |
| Secret `APP_REPO` | The application repository's `owner/name`. It is a secret only so that the name is not written in this public repository; the workflow masks it before use |
| The package | An artifact named `e2e-package` on the build run `run_id`, kept for one day. Its zip unpacks straight into an empty folder, and that folder is the package root (it holds a `package.json`). The package has no `scripts` and no `node_modules`, so `npm run e2e:serve` does not work in it and there is no `npm ci`; it is verified and started with its own two commands (below). Nothing is installed or built on this side |
| Package commands | From the package root: `node dev-scripts/e2e/package.ts --verify .` first (it prints counts and fixed codes only and exits 1 on a problem), then `node dev-scripts/e2e/run.ts -- <test command>`, which starts the isolated server, runs the command with the variables of `e2e-contract.md` section 3 set, and stops the server. `run.ts` takes the same flags as `npm run e2e:serve` in a checkout (`--seed uat`, `--today YYYY-MM-DD`; `--api-only` and `--build-dir` are not needed, the build is inside). Its exit code is the command's, except that `2` means the server could not be started (no build, the seed failed, the server did not answer) and `127` means the command could not be started; `130` and `143` are Interrupt and Terminate |
| Runner | `ubuntu-latest` only. Node 24 on the runner (the application's version); the tests themselves need Node 20 or newer. The whole run has a 20-minute limit; a run that hits it is cancelled and is `error`. Only the npm download cache is used (public files only, saved by a successful run). The Playwright browser and the operating system libraries are installed on every run; a cache of the browser was measured and made the run slower |
| Settings | Workflow permissions stay `read`; full-length commit SHAs are required for every action the workflow uses (`sha_pinning_required`) |

## The outcome, what the application run reads, and the status it posts

The steps of the run that matter are named exactly `Fetch the package`, `Verify the package`, `Run the tests` and `Classify`. `Run the tests` does not decide the result: it records the exit code of `dev-scripts/e2e/run.ts` and carries on (`continue-on-error`), and `Classify` (`if: always()`) decides.

| What happened | Outcome |
|---|---|
| `Run the tests` exited `0` | `success` |
| `Run the tests` exited `1` (the test runner's code for failing tests, or no test found) | `failure` |
| `Run the tests` exited any other non-zero code (for example `2`: the server did not start; `127`: the command did not start; `130` or `143`: interrupted) | `error` |
| `Run the tests` was skipped (an earlier step failed: the inputs, the checkout, the install, the app token, `Fetch the package` or `Verify the package`) | `error` |
| The run was cancelled or timed out, was refused because it was not started from `main`, or `Classify` itself did not run | `error` |
| The application run finds no run for its `gate_id` within its time limit, or the run has no outcome line | `error` |

Only a failing test is `failure`; everything else that stops the run from giving an honest pass or fail is `error`. `error` means the run itself broke, for example a failed download or a server that did not start, not a failing test. `Classify` also fails the run unless the outcome is `success`, so the run's conclusion agrees with the outcome.

**What the application run reads.** The poller finds the run by `gate_id` in its title (and the dispatching App's account), waits for it to complete, and takes the outcome that `Classify` printed as one public notice line (an annotation of the job, read through the API) together with the run's conclusion: `success` needs a `success` conclusion, `failure` and `error` need a `failure` one; any other pairing, a missing or repeated line, a missing run, or a cancelled or timed-out run, is `error`. **The line is fixed:** `Classify` prints `::notice title=gate::gate result: <result>`, so the annotation has the level `notice`, the title `gate` and the message `gate result: <result>`, with `<result>` one of `success`, `failure`, `error`. The counts are not in the notice: the step `Report the counts` prints one log line, `gate counts: passed=<n> failed=<n> skipped=<n> flaky=<n>` (digits only, never a test name; zeros when the run did not get as far as running tests), which the poller reads from the job log to make a description such as `42 passed, 0 failed`; if the line is missing the description carries the outcome only.

**The limits, in order.** The poller looks for the public run for at most 2 minutes and gives up on the whole wait (finding and waiting together) after 25 minutes; at the limit it cancels the public run and the outcome is `error`. The application's gate job is limited to 30 minutes, and this repository limits the public `app-gate` job to 20 minutes, below the poller's, so the order is 20 < 25 < 30. (A token lasts one hour.) The first real gate run found the public run in 21 seconds and it finished in 1 minute 27 seconds.

**The status the application run posts:**

| Field | Value |
|---|---|
| Posted by | The application repository's gate run, not this repository |
| Context | `playwright/e2e` |
| States | `pending`, `success`, `failure`, `error` (`error` means the run itself broke, for example a crash, a failed download or the time limit, not a failing test) |
| Description | Counts only, for example `42 passed, 0 failed`. Never test names that quote app internals, never response bodies, never server output |
| Target link | None |

All other output of the tests, the server and the downloads is written to files on the runner and never printed; no trace, video, screenshot, report or package is uploaded.

On GitHub Free the status is **advisory**: nothing blocks the merge button.

**Credentials.** No personal access tokens: each side mints a short-lived (about one hour) GitHub App installation token in the job, for one repository and one permission, and the token is revoked when the job ends. The application repository's App has **Actions: read and write on this repository** (to dispatch, read the run and, at the time limit, cancel it). This repository's App has **Actions: read only on the application repository** (to fetch the package): its client ID is the variable `APP_CLIENT_ID` and its private key the secret `APP_PRIVATE_KEY`, and the secret `APP_REPO` holds the application repository's name, kept out of public logs. Each side's values live in the environment `e2e-gate` of its repository, so they are reachable only from the gate jobs. Nothing here can write to the application repository.

## Not this gate

`staging/verified` and `production/deployed` are posted by the separate operations repository after it deploys a candidate, not by this gate.
A post-deploy smoke suite against a candidate or staging address **is undecided and open**: it can use neither a throw-away server nor the
development sign-in, so it needs a different way to sign in and a different way to keep its data apart. Nothing for it is built or promised here.

## Other gate rules (Accepted 2026-12-25)

- **Same-named branches.** A Playwright pull request is gated against the app branch with the same name, or app `main` if there is none; after each merge to `main` in either repository, Playwright `main` runs against app `main` (counts only). The workflows run only on `workflow_dispatch` (decided 2026-12-25): a Playwright pull request is gated by dispatching `app-gate`, by hand or from the application's gate run.
- **Runners and results.** Standard `ubuntu-latest` runners only, and public logs carry counts only. **This gate stores no results:** the public run writes them nowhere, and the application pipeline reads the counts from its log. Writing results to a private place, with old run folders deleted by a scheduled job after about 90 days, is a later step on the application side and is not built.
- **The required status.** The status stays advisory; it is made required only after the gate workflow has run green on `main`.
- **What the PR tiers do not see.** A change to the shared test code (the Screenplay kit) runs the smoke tier and only the specs that changed; the full suite is what proves such a change, and it is not part of this gate.
