# Journal — Flakiness check: three consecutive full runs

**Date**: 2026-11-23
**Task**: Run the full suite three times in a row against the application and record whether any test showed timing or state flakiness.
**Branch**: `main` (local clean-up done; this entry is not yet committed)
**Reporter**: E2E testing session
**Target environment**: Windows 11, Node 24, installed Google Chrome (`E2E_BROWSER_CHANNEL=chrome`), application started by its `e2e:serve` harness

## Summary

After the initial specs were merged into `main`, the local branches `test/initial-ui-specs` and `docs/e2e-ui-contract` were
deleted (both had identical content already on `main`; the squash merge is why a forced delete was needed). The full suite
(51 tests: 47 api, 4 ui) was then run three times in a row, each run through the harness so each had its own fresh throwaway
database and address. **All three runs passed 51 of 51, with no retries, no flaky results and no skips.** No test showed state
flakiness. The only timing difference was a slower first run (about 4 s), mostly in the four browser tests.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| local branches | Deleted `test/initial-ui-specs` and `docs/e2e-ui-contract` | Both merged into `main`; remote copies untouched |
| `journal/2026-11-23/065147-flakiness-check-three-runs.md` | This entry | Handover |

No test, helper or contract file changed.

## Decisions

- Each run was started separately through `npm run e2e:serve -- npm --prefix <this repo> test`, so every run had a new database; runs did not share state.
- The suite was run with `--reporter=dot,json` (JSON written to `logs/`) so per-test durations and retry counts could be compared; the config itself is unchanged.
- Flakiness is judged by three signals: any non-pass result, any retry or "flaky" status, and per-test duration spread between runs. `retries` is 0 in the config, so a flaky pass could not hide behind a retry.

## Verification

| Command | Log file | Result |
|---------|----------|--------|
| `npm run e2e:serve -- npm --prefix <this repo> test` (run 1) | `logs/2026-11-23-flaky-run1.log` (+ `.json`) | 51 passed, 0 failed, 0 skipped, 0 flaky; 16.9 s |
| same (run 2) | `logs/2026-11-23-flaky-run2.log` (+ `.json`) | 51 passed, 0 failed, 0 skipped, 0 flaky; 12.8 s |
| same (run 3) | `logs/2026-11-23-flaky-run3.log` (+ `.json`) | 51 passed, 0 failed, 0 skipped, 0 flaky; 12.4 s |
| run summary | `logs/2026-11-23-flaky-summary.txt` | all three exit code 0 |

All 51 tests appeared in all three runs, each with a single attempt and a "passed" result.

## Progress Trend

| Iteration | Date | Passed | Failed | Skipped | Notes |
|-----------|------|--------|--------|---------|-------|
| First live run (owner) | 2026-11-23 | 51 | 0 | 0 | 7.4 s |
| Stability run 1 | 2026-11-23 | 51 | 0 | 0 | 16.9 s; slower, see timing below. Run on `--reporter=dot,json` |
| Stability run 2 | 2026-11-23 | 51 | 0 | 0 | 12.8 s |
| Stability run 3 | 2026-11-23 | 51 | 0 | 0 | 12.4 s |

### Timing by test (milliseconds, runs 1 / 2 / 3)

| Group | Run 1 | Run 2 | Run 3 | Reading |
|-------|-------|-------|-------|---------|
| Browser (4 tests), slowest: opens at "/" | 3959 | 3080 | 2874 | Run 1 is 0.2 to 1.1 s slower on each of the four browser tests; runs 2 and 3 agree within 10 percent |
| Browser (4 tests), sum | about 11.4 s | about 8.8 s | about 8.5 s | About 2.6 s of run 1's extra time; the rest of its extra wall time is outside the test bodies |
| Api (47 tests), slowest single test | 65 | 33 | 38 | The health check; every other api test, including the people lifecycle and `sync/pull` tests, is 55 ms or less in every run |
| Sum of all 51 test durations | 12.3 s | 9.4 s | 9.2 s | Wall time was 16.9, 12.8 and 12.4 s |

## Constraints touched

- Public repository: only counts, test names and millisecond durations are recorded here; no response bodies, addresses, ports or log content. Raw output and JSON stay in gitignored `logs/`. Preserved.
- Black box: the application was only started through its harness; no application source or journals were read.
- No AI attribution: no tool name, model name or trailer in this entry. Preserved.
- `main` is PR-only: this entry is uncommitted on `main`. It needs a branch and a pull request, so nothing was committed.

## Outstanding Items

- **Not measured:** three runs, one worker, one machine. This shows no flakiness at that size; it does not prove there is none. Linux and macOS, a loaded or slower machine, and the CI gate runner were not tried.
- **Slow first run:** run 1 was about 4 s slower in wall time. Roughly 2.6 s of that was in the four browser tests and the rest outside test bodies. The likely cause is a cold browser and a cold file cache on the first launch, but this was inferred from the timings, not diagnosed. If the gate ever applies a tight per-test timeout to browser tests, leave headroom for a first run roughly 1.5 times the warm time.
- **Application build and branch:** the harness runs whatever build is already present in the application folder. This session did not rebuild it and did not check which application branch was checked out; the owner asked for `main`.
- Remote branches `test/initial-ui-specs` and `docs/e2e-ui-contract` still exist on `origin`. Repository rules say to delete a branch after its pull request merges, because the gate picks up a same-named branch.
- Orders, invoices and print views through the browser are still blocked on the contract's browser sign-in piece.

## Next Steps

1. Commit this entry on a branch, as its own `[Docs]` subject: `git switch -c docs/flakiness-check-journal`, then `git add journal/2026-11-23/065147-flakiness-check-three-runs.md`, then commit and open a pull request. Do not commit on `main`.
2. Delete the two merged remote branches on GitHub (or with `git push origin --delete test/initial-ui-specs docs/e2e-ui-contract`) so the gate cannot pick them up.
3. Repeat the three-run check once the application changes again, or from the gate's Linux runner, before relying on it as a required check.
4. Ask for the browser sign-in piece (contract section 2) so the orders and invoices specs can be written.
