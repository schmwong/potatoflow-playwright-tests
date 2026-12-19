# Where a test belongs: the testing pyramid (shared by the app and the Playwright repository)

**Status: Accepted** (accepted by the owner on 2026-12-19).

This is the one agreement between the two repositories about **which layer proves what**. The Playwright repository reads it; the app repository follows it. It holds no server internals.

## The rule

**A behaviour is proved at the lowest layer that can show it. Only what no lower layer can show is proved in a browser.**

## The layers

| Layer | Where | What it asks | Speed |
|---|---|---|---|
| Unit and model | App repository | Does plain code do its job: money arithmetic and rounding, form checks, the sentences of refusals, autosave timing, screen models run with fakes? | milliseconds |
| Database, sync and service | App repository | Do the stored rules hold: limits, append-only history, totals, two devices and a server agreeing over a lossy fake network? | tens of milliseconds |
| Backend routes | App repository | Do the HTTP routes answer, refuse and filter as the contract says? | tens of milliseconds |
| Platform in a real browser (few) | App repository | Do the local storage, the worker, restart and sync work in a real Chromium? | seconds |
| Kit unit specs (`@unit`) | Playwright repository | Do the test kit's own pieces work? No server, no browser. | milliseconds |
| Smoke, sanity, integration, e2e | Playwright repository | Smoke: the app starts. Sanity: a screen shows one rule of the contract. Integration: parts agree (screen with storage, screen with server). E2E: a whole journey. | seconds to a minute each |

## Rules both repositories follow

1. **Rules are proved below the browser.** Arithmetic, rounding, limits, validation and the wording of refusals are proved by the app below the browser. A browser test shows that the screen carries the rule **once**, with one example for each kind of rule. It does not repeat every case.
2. **A browser test earns its place** by something only the whole shows: a test id and a visible word are there; a role sees or does not see a control; focus, layout and touch-target size; navigation; the wiring between screen, worker and server.
3. **A defect found at a high layer gets its regression test at the lowest layer that reproduces it.** The browser test stays only if the fault was in the wiring. A browser test that found a defect is not the only test of it.
4. **Shape.** Inside the browser tiers the number of tests falls as the tier rises: more sanity tests (one rule each) than integration tests, and more integration tests than e2e journeys. A feature adds mostly sanity tests and at most one or two journeys. A pull request whose browser tests outnumber its lower-layer tests for the same feature says why in its description.
5. **Running.** A change runs the layers below the browser and the browser specs of its own area. The full browser suite is run by the gate; a local full run is the exception and its log is kept. Suite time is recorded (with the counts per tier) in the Playwright repository's inventory. No test asserts a time.
6. **A jump in suite time or in failures is investigated from the bottom.** First run the same tests against the previous build and compare. Then measure the layer that can show the cost (database and sync, then the worker in a real browser). Whole runs come last.
7. **A test that fails in a full run and passes alone is a defect** in the test or in the app. Reproduce it at the lowest layer and fix it. Do not hide it with retries.

## What each side owes

- **The app repository:** the rules proved below the browser; a contract entry for every id, word and role behaviour a browser test may use; and, for a defect first seen by a browser test, the lower-layer regression test and a line in the contract changelog.
- **The Playwright repository:** browser tests only for what rule 2 allows; one tier tag per test; the counts per tier and the suite time in its inventory with every paired pull request; and a note in its strategy file that points here.

## The shape today (2026-12-16)

| | Tests |
|---|---|
| App repository, all layers below the browser | about 2,820 |
| Playwright repository, HTTP only (no browser) | 145 |
| Playwright repository, browser: smoke / sanity / integration / e2e | 9 / 80 / 39 / 145 |
| Full browser run | 78 to 96 minutes (35 minutes for 366 tests on 2026-12-13) |

The e2e tier is larger than sanity and integration together, which rule 4 says should not be so. Moving single-rule checks down a tier is a task for the Playwright session to propose; nothing here asks for a test to be deleted. The invoice-modifier tests of 2026-12-14 (a) (52, in `004_e2e`) are the first to review against rule 1.
