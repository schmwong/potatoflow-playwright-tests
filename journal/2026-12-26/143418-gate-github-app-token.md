# Journal — The gate fetches the package with a GitHub App token

**Date**: 2026-12-26
**Task**: Replace the personal access token of the `app-gate` workflow with a short-lived GitHub App token, and add a pointer doc
**Branch**: docs/gate-github-app-token
**Reporter**: E2E testing session
**Target environment**: no application run; the workflow has not run with the new token

## Summary

`app-gate.yml` no longer uses a personal access token. It makes a token of about an hour for the one application repository, with Actions: read only, and uses it only in `Fetch the package`. No test changed.

## Findings

- **Workflow:** two new steps before `Fetch the package`: `Resolve the application repository` (checks that `APP_REPO` is `owner/name` and masks both parts before the token action logs them) and `Create the app token` (the action pinned by full commit SHA, `permission-actions: read`, client ID from a variable, private key from a secret). `Fetch the package`, `Verify the package`, `Run the tests` and `Classify` keep their names and logic. The token is in the env of no other step.
- **Names in this repository:** variable `APP_CLIENT_ID`, secrets `APP_PRIVATE_KEY` and `APP_REPO` (unchanged). The old token secret is no longer read and can be deleted once the new ones are set.
- **Docs:** `docs/07-ci/cross-repo-auth.md` is a short pointer to the application repository's setup guide, which is not copied here and whose change is still open. `pr-gate.md` lists the new variable and secrets and adds the token step to the reasons `Run the tests` can be skipped. No decision record was edited: the earlier one describes a read-only token, which this change refines.
- **Not done:** no contract version or changelog entry, because `pr-gate.md` is a copy of the application's contract and the label should follow the application side. The request mentioned a `status.md`, which this repository does not have.
- **Open:** a dispatch against another branch runs that branch's copy of the workflow with the same secrets; limiting the secrets to an environment that only `main` may use is not done.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check (405 tests), unit specs (19), component list | pass; pass; 19 passed; unchanged |
| Workflow file | parses; every action is pinned by full SHA; the token appears only in `Fetch the package`; the four fixed step names are present |
| Resolve step, dry-run | 2 valid forms accepted (own owner, other owner), 4 invalid forms refused (no slash, two slashes, name too short, empty) |
| Public scan | pass |
| The workflow on GitHub with the app token | not run: it needs the app, its installation and the variable and secrets |

## Next steps

- After the application side's guide merges: create the app, install it on the application repository only, set `APP_CLIENT_ID` and `APP_PRIVATE_KEY`, dispatch one run by hand, then delete the old token secret.
- Decide on an environment limited to `main` for these values.
