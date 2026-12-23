# Journal — The full-suite gate on the right-sized tests, and a probe of the page layer

**Date**: 2026-12-23
**Task**: Find out whether the customer-lock timeout comes from the page or browser layer, then run the single full-suite gate with one worker
**Branch**: feat/do-discounts-and-surcharges-invoice-review-ui
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px) and a phone-sized window; the small contract world

## Summary

A probe of the page and browser layer found no state carried between tests and small page costs. Set-up time did grow with the amount of data in the world, in read work off the page's main thread, and it grew a lot more when the host was busy. The one full-suite gate (393 tests, one worker, no changes to any test) gave 377 passed, 3 failed, 13 skipped in 55.2 minutes. The 3 failures are the last three tests of the customer-lock sanity spec, each a 30 second timeout. Every other spec passed, including the 27 invoice-modifier tests and the three specs that failed in earlier runs. The gate is not green, so the pull request stays a draft.

## Findings

- **Page layer (probe of 14 and 22 iterations of the customer-lock scenario, after the four sanity specs that come before it):**
  - Nothing carries between tests: no saved preferences, 3 session-storage keys and 1 IndexedDB database in every iteration, no running animation at the start of a test, the window size and reduced motion reset each time. The local database grows from 4.84 to 5.49 MB over 66 orders.
  - Page costs are small: about 0.8 s of an 11 s iteration on the page's main thread when the host is quiet, layout and style at most about 60 ms per tick, one animation per card (26 to 89 cards).
  - The order-save step (Submit to the DO number) does not grow with the world (about 7 ms per iteration), but it stretches with host load.
  - Wait time grows in app open, customer type-ahead and list render by about 0.3 s each per added three orders. This is off the page's main thread; it goes to the application session.
  - Host load adds about 0.5 s of wall time per percentage point of host CPU. Iterations took 11 to 13 s at about 25% host CPU and 30 to 44 s at 50 to 64%.
- **Gate run, host not quiet:** Edge and Chrome were still open; 0.49 GB of 15.5 GB was free before the run began. During the run: host CPU averaged 29% (62% in the five minutes in which the customer-lock tests ran, 19% to 33% in the others); free memory averaged 1.3 GB and fell to 232 MB at the lowest; disk bursts reached 304 MB/s (5 samples of at least 100 MB/s); Chrome used 3.1 GB on average, Edge 1.0 GB and this desktop app 1.4 GB.
- **Customer-lock:** the first seven tests passed; `the lock lets go when the order is moved to the customer's other draft invoice`, `the move bar offers both moves and no longer carries the old hint` and `a customer with no other open draft cannot be moved to an existing draft` timed out at 30 s. The same spec alone passes (9 to 13 s a test). No `ADMIN_EXISTS` refusal and no `Submit order` failure occurred.
- No test was changed, no `test.slow()` was added and the timeout was not raised.

## Verification

| Run | Result |
|-----|--------|
| Full suite, small world, one worker, 393 tests (smoke 10, sanity 122, integration 141, e2e 120) | 377 passed, 3 failed, 13 skipped, 55.2 min |
| Failures | 3 sanity tests of customer-lock, each a 30 s timeout |
| The 27 invoice-modifier tests; order-to-invoice, rebill-draft, snapshot-at-issue | All passed |
| Unit specs, typecheck, structure check | 19 passed (last run 2026-12-19); pass; pass |

## Not covered, and why

- Unchanged from the 2026-12-19 entry.
- No run on a quiet host: Edge and Chrome were open. Whether the three timeouts would repeat on a quiet host is not known.

## Next steps

- The application session looks at the read work that grows with the world (app open, customer type-ahead, list render).
- Run the gate again on a quiet host (other browsers closed) if the pull request is to be marked ready on a green run.
- Merge the application change first, then this branch straight after; delete the branch on merge.
