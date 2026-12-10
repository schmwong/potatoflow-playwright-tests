# Journal — The in-use reason from contract 2026-12-11 (c)

**Date**: 2026-12-11
**Task**: Add contract 2026-12-11 (c) and turn the pending `data-reason="in-use"` test into real tests
**Branch**: fix/db-worker-opfs-lock-and-zero-state
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

Contract 2026-12-11 (c) says why the app could not open: `startup-error` always carries `data-reason` (`in-use`, `open-failed`,
`connection`), with exact words in its `h1` and `p`. It also sets out the app's own tries before `in-use` (7 tries, about 6 s; allow 15 s)
and what Retry does. The pending test from the previous entry is now two real tests, and nothing is left waiting for the contract on this
branch.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Version 2026-12-11 (c): new section 3 part "When the local records are in use", the OPFS lock paragraph and the 5.5 "Opening the app" row point to it, changelog entry | The contract entry for the paired change |
| `tests/003_integration/local-database/...spec.ts` | `test.fixme` replaced by "a second tab says the app is open in another tab" and "Retry in the second tab says so again while the first tab is still open" | Contract steps 2 and 3 of its test flow |
| `screenplay/ui/locators/enrolment.ts` | `StartupLocators.error`, `errorHeading` (`h1`), `errorSentence` (`p`) | The words have no test ids of their own |
| `screenplay/questions/local-database/TheLoadingScreen.ts` | `saysTheAppIsOpenInAnotherTab()`: `data-reason="in-use"`, the exact `h1` and `p`, Retry | |
| `screenplay/tasks/local-database/PressRetryOnTheLoadingScreen.ts` | `andWaitForTheTriesAgain()`: the failure goes while the app tries, then shows again | So the Then never reads the old screen |
| `screenplay/interactions/WaitFor.ts` | `WaitFor.gone()` | |
| `OpenTheAppWhileAnotherTabHasIt` | Allows 30 s (was 60 s) | The contract gives about 7 s and asks for at least 15 s |

## Verification

| Run | Result |
|-----|--------|
| Local-database spec, through the harness, against the paired application branch | 4 passed, 0 failed |
| Full suite, same | 201 passed, 0 failed, 2 skipped (203 tests), 7.6 min |
| `npm run typecheck`, `npm run check`, `sh scripts/check-public.sh` | All pass (203 tests listed) |

Timing notes: the in-use test took about 13 s and the Retry-while-open test about 19 s, both including the enrolment of their own browser.
The catch-up test again left the first screen while the sync line read "Syncing…". `startup-slow` is not asserted either way, as the
contract asks.

## Next steps

- Merge the application change first, then this branch straight after.
- Still open from before: the two `@pending` tests, and a run on the seven-year world.
