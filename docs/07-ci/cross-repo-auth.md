# How the gate reaches the application repository (pointer)

The `app-gate` workflow reads one thing from the private application repository: the `e2e-package` **Actions artifact** of a build run (an artifact, not a release). It does so with a short-lived GitHub App token, not a personal access token.

## What this repository does

| Item | Detail |
|---|---|
| Action | `actions/create-github-app-token`, pinned by its full commit SHA in `.github/workflows/app-gate.yml` |
| Token | About one hour, for the one application repository, **Actions: read** only (`permission-actions: read`). It is revoked when the job ends and is only in the env of `Fetch the package`, never of `Run the tests` |
| Environment `e2e-gate` | The job runs in it and the three values below are held in it. It accepts runs from `main` only, so a dispatch of another branch's copy of the workflow is refused before any step runs and cannot read them |
| Variable `APP_CLIENT_ID` | The app's client ID (not a secret) |
| Secret `APP_PRIVATE_KEY` | The app's private key. The repository owner is a user account, so the keyless OIDC mode of the action is not available and one key is kept |
| Secret `APP_REPO` | `owner/name` of the application repository, unchanged. The workflow masks both parts before the action logs them, so the name never reaches a public log |

## What is not here

The setup guide itself (creating the app, installing it on the one repository, its permissions, rotating the key) is in the application repository's documentation, as its cross-repo auth guide. It is not copied here, because it names private things. The guide is merged there. That repository is private, so it is not linked from here: ask the repository owner for the setup steps.

Nothing from the application, no artifact, log or package, is stored in this repository (see `pr-gate.md` and `AGENTS.md`).
