# Journal — The gate no longer caches the Playwright browser

**Date**: 2026-12-28
**Task**: Remove the Playwright browser cache from `app-gate` after two real runs showed it made the job slower
**Branch**: chore/gate-drop-browser-cache
**Reporter**: E2E testing session
**Target environment**: two real `app-gate` runs from `main` (read from their step records and logs; no log content is copied here)

## Summary

The two steps that restored and saved `~/.cache/ms-playwright` are gone. The npm download cache stays. Nothing else in the workflow changed. No test changed.

## Findings

- **The cache worked:** the first run found no cache and saved one (about 293 MB); the second run hit it, restored it, and skipped the save, as designed.
- **It did not pay:** with the cache the job took about 80 seconds against about 60 seconds without it, and the whole run was longer too. Restoring 293 MB took about 6 seconds. The install step still ran `npm ci` and `npx playwright install --with-deps chromium` in full, so the browser download it replaced was a small part of that step.
- **Kept as before:** `environment: e2e-gate`, every remaining action pinned by full SHA, the workflow permissions, the 20-minute limit, the token only in `Fetch the package`, and the four fixed step names.
- **npm cache:** still on. Its own effect was not measured separately, so it is left alone here. If a later check shows it does not pay either, remove `cache: npm` the same way.
- **Docs:** the runner row of `docs/contract/pr-gate.md` now says only the npm cache is used.
- **Left behind:** the browser cache entry from the earlier runs stays in the repository's cache list until it is deleted or expires. It is no longer read or written.

## Verification

| Run | Result |
|-----|--------|
| Typecheck, structure check (405 tests), unit specs (19), component list | pass; pass; 19 passed; unchanged |
| Workflow file | parses; every action is pinned by full SHA; no cache step for the browser; the token is still only in the env of `Fetch the package`; the four fixed step names are present |
| Public scan | pass |
| The workflow on GitHub without the browser cache | not run |

## Next steps

- After the first run from `main` with this change, check that the job time is back near 60 seconds.
- Moving large test evidence to private storage, and installing dependencies without their install scripts, are still left to their own changes.
