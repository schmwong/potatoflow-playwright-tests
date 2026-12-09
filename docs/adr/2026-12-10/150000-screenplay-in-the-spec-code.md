# Write the Given/When/Then in the spec code, over one layer of domain tasks

## Status

Accepted. Supersedes `120000-screenplay-and-gherkin-on-playwright.md`.

## Context

The first design compiled standalone Gherkin `.feature` files into Playwright specs (playwright-bdd) and bound them with a layer of
step definitions. Review found three problems: a third layer (steps) between the scenario and the tasks that only forwarded calls; two
places to read a test (the feature and the step file); and a structure that is not the Screenplay architecture this project follows,
where the BDD sits in the spec code (`given`/`when`/`then` over tasks and questions) and specs are plain Playwright files.

The reference architecture splits tasks into business tasks and technical tasks. In practice most business tasks here were one click on
one element, so the split added files and indirection without adding clarity. Its interactions also take CSS strings, which conflicts with
the rule that every selector lives in one place.

## Decision

1. **BDD in the spec code.** Specs are plain Playwright `.spec.ts` files that use `given`, `when`, `then` from `screenplay/bdd/BddHelpers`,
   tasks, and questions. No `.feature` files, no step definitions, no `playwright-bdd`.
2. **One When and one Then per test, or per `test.step`.** Several preconditions go in Given, chained with `.and(...)`. A journey is
   several `test.step` blocks that each have their own When and Then. `npm run check` counts them.
3. **One layer of tasks, grouped by domain** (`navigation`, `view`, `orders`, `ticks`, `timeline`, `invoices`, `server/...`). A task composes
   interactions and other tasks. A spec never calls an interaction. The business/technical split is dropped.
4. **Interactions take a Target** (`(page) => Locator` from `screenplay/ui/locators/`) and a description. No selector string outside
   `ui/locators/`; `npm run check` audits it.
5. **Questions are self-validating and compose Checks.** A Check is one atomic imperative verification (`CheckElement`, `CheckLayout`,
   `CheckText`, `CheckBrowser`, `CheckAgainstNote`). Questions for a domain live together (`TheMoveBar`, `TheOrderCard`).
6. **Test folders by maturity:** `000_unit_test`, `001_smoke`, `002_sanity`, `003_integration`, `004_e2e`, `099_codegen_drafts`. HTTP-only specs sit in
   an `api` folder inside their tier and run in the `api` project. The HTTP specs are rewritten as Screenplay specs over the `CallAPI` ability.

## Consequences

- One place to read a test, and the trace reads GIVEN / AND / WHEN / THEN.
- A contract change to an id or a rule touches one locator file and one question or task, not step text.
- Fewer layers, but a task can grow large; split a task when it passes about 30 lines or serves two domains.
- Splitting every multi-action scenario into tests or steps makes tests more numerous and slightly repetitive in Given.
- `playwright-bdd` is removed from the dependencies. The tests still need a signed-in browser identity to run the UI tiers (unchanged).
