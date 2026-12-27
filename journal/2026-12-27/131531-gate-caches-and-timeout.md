# Journal — The gate's time limit and caches

**Date**: 2026-12-27
**Task**: Lower the `app-gate` time limit and cache the npm downloads and the Playwright browser
**Branch**: chore/gate-caches-and-timeout
**Reporter**: E2E testing session
**Target environment**: no application run; the workflow has not run with the caches

## Summary

The job limit is now 12 minutes (was 30). The npm download cache is on, and the Playwright browser download is cached with an exact key. Nothing else in the workflow changed. No test changed.

## Findings

- **Limit:** `timeout-minutes: 12`. Setup is a few minutes, so a gate with many added or changed specs could reach it. A run that is cancelled by the limit has no result line and is `error` for the application pipeline. If that happens, raise the limit or narrow what the PR tiers run.
- **npm cache:** `cache: npm` on `setup-node`. That action uses an exact key from the lock file and no fallback for npm.
- **Browser cache:** a new step, `Cache the Playwright browser`, with `actions/cache` pinned by full commit SHA. Path `~/.cache/ms-playwright`, key `playwright-<OS>-<hash of package-lock.json>`, no fallback key. The step sits after the checkout of the matched test branch, so the key is that branch's lock file. The cache is saved only when the whole job succeeds; a failing gate run does not save it.
- **System libraries:** the install step keeps `--with-deps` and runs on every run, so a cache hit never skips the operating system libraries.
- **Contents:** only public packages and browser files. Nothing from the application is cached: its package lives in the runner's temp folder and is never cached or uploaded.
- **Kept as before:** `environment: e2e-gate`, every action pinned by full SHA, the workflow permissions, the token only in `Fetch the package`, and the four fixed step names.
- **Docs:** the runner row of `docs/contract/pr-gate.md` states the limit and the caches.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check (405 tests), unit specs (19), component list | pass; pass; 19 passed; unchanged |
| Workflow file | parses; every action is pinned by full SHA; no `restore-keys`; the token is still only in the env of `Fetch the package` |
| Public scan | pass |
| The workflow on GitHub with the caches | not run |

## Next steps

- After the first real run, check the time of a cold run against the 12-minute limit, and that the second run restores both caches.
