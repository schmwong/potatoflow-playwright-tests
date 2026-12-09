# Write browser tests as Gherkin scenarios over a Screenplay layer, in the Playwright runner

## Status

Superseded by `150000-screenplay-in-the-spec-code.md` (2026-12-10). The Gherkin and step-definition layer was replaced by Given/When/Then in the spec code.

## Context

The browser tests must follow a contract that changes often (screens, test ids, rules such as the customer lock on ticks).
Test ids and screen flows written inline in each spec make every contract change a search-and-edit across many files, and
removed ids can linger unnoticed. The tests also need one runner for HTTP checks (per-role `request` contexts) and
browser checks, one throw-away server per run, and a way to say what a person with a given role does in business words.

Alternatives considered:

- **Plain Playwright specs with page objects.** Lowest cost, but selectors and business steps mix, and scenarios are not
  readable by non-developers. Rejected.
- **Cucumber.js as its own runner.** Gives Gherkin but a second runner, no Playwright fixtures, `request` contexts or
  projects. Rejected.
- **playwright-bdd** (Gherkin compiled to Playwright specs). One runner, fixtures and projects kept. Accepted.

## Decision

- Features live in `features/` (Gherkin) with thin step definitions in `steps/`. `playwright-bdd` compiles them into
  `.features-gen/` (git-ignored) through `npm run bddgen`; `npm test` does this first.
- Behind the steps is a Screenplay layer in `screenplay/`: actors with abilities (`BrowseTheWeb`, `CallApi`), business
  tasks built from technical tasks and interactions, questions that return values, and checks that retry. Every selector
  is one `Target` in `screenplay/ui/targets.ts`; ids removed by the contract are listed once in
  `screenplay/ui/removed-ids.ts` and `npm run check` fails if they appear anywhere else.
- Every test carries exactly one tier tag: `@smoke`, `@sanity`, `@integration` or `@e2e`. Other tags are orthogonal
  (`@api`, `@rbac`, `@needs-identity`, `@pending`). `npm run check` enforces it.
- Roles are people from the seeded world. HTTP uses `E2E_AUTH_<PERSON>`. A browser as a signed-in person needs a stored
  browser state named by `E2E_STORAGE_STATE_<PERSON>`; without it those scenarios are skipped with a stated reason.
- Isolation is the harness's: one server and database per run on a loopback address. Scenarios create their own
  customers with unique names and never touch seeded records.

## Consequences

- Contract changes are made in one place (a target, a task, or the removed-ids list) and the sentences in features stay stable.
- Scenarios that need a signed-in browser are written and type-checked but skipped until the contract can enrol a
  browser as a seeded person; the skip reason says so. Only the fresh-browser smoke scenario runs in a contract run today.
- Browser storage state may not capture everything the app keeps in the browser; a stored profile folder may be needed.
  This is unverified and is an open question for the contract.
- A new dependency (`playwright-bdd`, pinned) and a generate step before every run.
- Ids guessed from the contract text but not yet seen on a live signed-in screen may need correcting when the first
  signed-in run is possible.
