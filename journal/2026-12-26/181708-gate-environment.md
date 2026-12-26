# Journal — The gate job runs in a restricted environment

**Date**: 2026-12-26
**Task**: Run the `app-gate` job in a GitHub environment that only `main` may use, and record it in the docs
**Branch**: chore/gate-environment-restriction
**Reporter**: E2E testing session
**Target environment**: no application run; the workflow has not run in the environment

## Summary

The job in `app-gate.yml` now declares `environment: e2e-gate`. The environment was created in GitHub by the repository owner and is limited to the `main` branch. This closes the open point left by the GitHub App token change. No test changed.

## Findings

- **Workflow:** one line, `environment: e2e-gate`, with a short comment. Nothing else changed: the four fixed step names, the token steps, the action pins and the masking are as before.
- **Effect:** a dispatch of another branch's copy of the workflow is refused by the environment before any step runs, so it cannot read the app client ID or the private key. The application pipeline sees a run with no result line and treats it as `error`, as the contract already says.
- **Docs:** `docs/07-ci/cross-repo-auth.md` and `docs/contract/pr-gate.md` name the environment and the restriction, and add the refused run to the reasons for `error`. Neither noted the restriction as open; the open point was only in the earlier journal entry, which is history and is left as it is.
- **Read-only look at the settings (before the change):** the environment exists with a single branch rule, `main`, and holds the variable `APP_CLIENT_ID` and the secret `APP_PRIVATE_KEY`. No variable or secret is set at repository level, so `APP_REPO` is not set anywhere yet; it needs to be added to the environment.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check (405 tests), unit specs (19), component list | pass; pass; 19 passed; unchanged |
| Workflow file | parses; the job declares the environment; every action is pinned by full SHA; the token is still only in the env of `Fetch the package`; the four fixed step names are present |
| Public scan | pass |
| The workflow in GitHub | not run: it needs the app, its installation and `APP_REPO` |

## Next steps

- Add `APP_REPO` to the `e2e-gate` environment.
- After the application side's guide merges and the app is created and installed, dispatch one run by hand from `main` to confirm the masking and the result lines, then delete any old token secret.
