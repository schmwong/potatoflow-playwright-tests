# Gate the application's pull requests with a poll-only workflow in this repository

**Status**: Accepted

## Context

The application's pull requests need a Playwright result before merge. This repository is public and the application is private, so the gate must run here, on a standard runner, without putting private source or a write-capable secret into a public workflow. Options weighed:

- **Build the application from source in the public workflow.** Rejected: it needs private source and the secrets to build it, and its build output would be in public logs.
- **The workflow posts the status to the application commit itself.** Rejected: it needs a token that can write to the private repository, held as a secret by a public repository whose branches run the tests.
- **Trigger on `pull_request` here.** Rejected: pull request triggers run branch code with repository secrets in the cases that matter, and `pull_request_target` is forbidden here.
- **Dispatch only, application side polls.** Chosen.

## Decision

- One workflow, `.github/workflows/app-gate.yml`, `workflow_dispatch` only, on `ubuntu-latest`, with `contents: read`.
- The application pipeline dispatches it with `gate_id`, `branch`, `sha` and `run_id`, finds the run by its title (`gate <gate_id>`), waits for it and posts the `playwright/e2e` status itself. This repository holds no write access to the application repository; its only secrets for the gate are a read-only token and the application repository's name, used by one download step.
- The workflow downloads the light test package of the build run `run_id`, verifies it, starts the contract's run from it with the package's own launcher, and runs the smoke tier plus the specs the matched branch adds or changes. The matched branch is the one with the same name as the application branch, otherwise `main`. The full suite is not part of the gate.
- Every input arrives through `env:` and is checked first. Every `uses:` is a full commit SHA, and the repository setting `sha_pinning_required` is on. One worker, no retries; output goes to files on the runner and only a counts line is printed. Nothing is uploaded.
- `pr` is not an input: inputs are shown on the public run page, so nothing that identifies a private pull request is sent.

## Consequences

- No credential that can change the application repository is exposed to code that runs here.
- Contract `pr-gate.md` now depends on the application side keeping an artifact named `e2e-package` that unpacks into a package root with its own verify and start commands, and on its pipeline matching the title and reading the outcome (the exit code of the tests is classified into `success`, `failure` or `error`, printed as one notice line, and the run's conclusion agrees with it).
- A change to the shared test code is not proved by the gate (only changed specs and the smoke tier run); the full suite stays the proof for it.
- Following a same-named branch means a typo in a branch name silently runs `main`; the log says which was used.
- Open: how a Playwright pull request starts its own run, and a post-deploy smoke suite.
