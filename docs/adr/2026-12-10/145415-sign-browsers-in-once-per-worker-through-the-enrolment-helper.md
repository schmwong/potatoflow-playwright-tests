# Sign browsers in once per worker and person through the enrolment helper

**Status:** Accepted

## Context

Until contract 2026-12-10 (e) a run could not sign a browser in as a seeded person, so the 47 signed-in browser tests skipped and
waited for a stored browser state (`E2E_STORAGE_STATE_<PERSON>`). Contract (e) adds an enrolment helper at `E2E_CONTROL_URL`
(`/enrol`, `/approve`, `/abandon`) and states that a signed-in browser cannot be saved and replayed: the device keys are
non-extractable, the token rotates and the data lives in the origin-private file system, none of which `storageState` carries. The
server also limits enrolment (one pairing window at a time, about six a minute, the admin once per run), and the app holds an
exclusive lock on its local database, so one context may show only one app page at a time.

Alternatives considered:

- **Enrol in `globalSetup` and save a storage state.** Not possible: the state does not survive the trip (see above).
- **Enrol a fresh context in every test.** Correct but slow, and 47 tests at six a minute would hit the server's rate limit.
- **A new actor builder layer.** Neither this repo's Screenplay docs nor the kit it follows has one; both use role actor fixtures.

## Decision

- A signed-in browser is made the real way by the `EnrolDevice` task over the `UseControlApi` ability: open a pairing window, open
  the app, read `setup-code`, approve it, pick the person's tile. A window that is not approved is abandoned in a `finally`.
- `screenplay/fixtures/enrolment.fixture.ts` holds **worker-scoped pages**, one context and one page per (worker, person), enrolled
  on first use: `annaPage`, `benPage`, `vicPage`, `adminPage`, `meiPage`, and `managerPage` (Anna, or Mei in the seven-year world).
- The kit's **test-scoped actor fixtures** (`manager`, `viewer`) stay. Each test gets a new actor on the enrolled page, after
  `BrowseTheWeb.startAfresh()` has left the app and cleared the view preferences. Specs keep their Given/When/Then shape.
- Opening and reloading pick the person again (a set-up browser opens on the picker). `PickTheProfile` waits for the sync line to
  read "Up to date" before going on, and `WaitForTheAppToOpen` presses the product's Retry if a load still meets the lock.
- `visitor` keeps a fresh context per test.

## Consequences

- The signed-in tests run in every contract run, with no files of browser state to keep out of git.
- Tests on one worker share a person's local data, so a test must not rely on a clean local database; tests already make their own
  orders and customers. A worker restarted after a failure enrols again, which counts against the server's rate limit.
- Running with more than one worker multiplies enrolments; the admin can be enrolled only once per run, so a second worker cannot
  use `adminPage`.
- Waiting for "Up to date" after each pick adds time to every signed-in test, most in the seven-year world's first catch-up.
