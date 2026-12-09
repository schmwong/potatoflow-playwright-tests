# Strategy and architecture

How the tests in this repository are built, and why. The application is a black box reached only through
`docs/contract/`. Rules for working in the repository are in `AGENTS.md`.

## The layers

```
Spec (tests/**/*.spec.ts)           given(actor).wasAbleTo(...).and(...)  /  when(actor).performs(...)  /  then(actor).shouldSee(...)
  ↓ uses
Tasks (screenplay/tasks/<domain>/)  what the person does, in the words of the product owner
  ↓ composes
Interactions (screenplay/interactions/)   one Playwright action on one element
  ↓ uses
Abilities + locators                BrowseTheWeb, CallAPI  /  screenplay/ui/locators/ (every selector lives here)

Questions (screenplay/questions/)   what the person sees; self-validating; they compose
  ↓
Checks (screenplay/checks/)         one imperative verification, atomic
```

Rules:

1. A spec holds no raw Playwright: no `page.`, no `request.`, no selector. It imports `test` and `expect` from
   `screenplay/fixtures/test-fixtures` and `given`, `when`, `then` from `screenplay/bdd/BddHelpers`. `npm run check` enforces this.
2. There is no standalone Gherkin: no `.feature` files and no step-definition layer. The Given/When/Then structure is the spec code.
3. **One `When` and one `Then` per test, or per `test.step` inside a journey.** Any number of preconditions go in `Given`, joined
   with `.and(...)`. A `Then` may chain `.and(...)` for more observations of the same outcome. A scenario with several actions
   is several tests, or several `test.step` blocks that each have their own When and Then. `npm run check` counts them.
4. One `test.describe` per file, never nested. Static factory methods (`TickOrder.firstOf(customer)`), never `new` in a spec.
5. Tasks are grouped by domain (`navigation`, `view`, `orders`, `ticks`, `timeline`, `invoices`, `server/...`), not split into a
   "business" and a "technical" layer (see the ADR on this). A task composes interactions and other tasks; a spec never calls an
   interaction directly.
6. Interactions take a **Target**, a function `(page) => Locator` from `screenplay/ui/locators/`, and a short description for the
   trace. No CSS string appears in a task, a question, a check or a spec.
7. Checks and Questions never print page text or response bodies. A failure says what was expected, with counts and flags.

## The locator policy

Every selector is a factory in `screenplay/ui/locators/` (`byTestId('orders-movebar')`, `orderCardsBilledTo(name)`). Selectors are
`data-testid` values from the contract; nothing else is relied on. The generic, parameterised helpers (`nthOf`, `tickLabelOf`) are
the documented exception: they take a Target and return a Target. `npm run check` fails on `.locator(` or `getBy*` anywhere in
`screenplay/` outside `ui/locators/` and `abilities/BrowseTheWeb.ts`, and on any selector in a spec. Ids the contract has removed
live only in `screenplay/ui/removed-ids.ts`.

## The tiers

Tests sit in folders by maturity, and each carries exactly one tier tag.

| Folder | Tag | What it asks |
|--------|-----|--------------|
| `tests/000_unit_test/` | `@unit` | Do the Screenplay pieces and data builders behave? No server, no browser (`npm run test:unit`). |
| `tests/001_smoke/` | `@smoke` | Does the app start, and do the first screens load? |
| `tests/002_sanity/<module>/` | `@sanity` | Does each feature do what the contract says, one rule at a time? |
| `tests/003_integration/<module>/` | `@integration` | Do parts agree: screen with local storage, screen with server, server rules that depend on each other? |
| `tests/004_e2e/<flow>/` | `@e2e` | Whole journeys through the screens. |
| `tests/099_codegen_drafts/` | none | Recorded drafts for exploration. Never run (`playwright.codegen.config.ts`). |

A spec that only calls HTTP routes sits in a folder named `api` inside its tier (`tests/002_sanity/api/`) and is run by the
`api` project with no browser. It also carries `@api`, and `@rbac` where it checks who may call what.

Naming: `{domain}-smoke_{scope}.spec.ts`, `{domain}_{feature}.spec.ts`, `{domain}-e2e_{flow}.spec.ts`.

## Identity and isolation

The harness gives one throw-away server and database per run on a loopback address. Each test gets its own page, browser context
and request context. Seeded people reach the server by the `Authorization` header in `E2E_AUTH_<PERSON>`. A **signed-in browser**
needs a Playwright storage state in `E2E_STORAGE_STATE_<PERSON>`; a contract run cannot enrol a browser as a seeded person
(contract section 2, "Missing"), so tests that need one skip with that reason stated, and run when the variable is supplied.
Whether a storage state also carries the app's origin-private storage is not verified.

Tests that need orders make their own through the screens, billed to a customer built by `CustomerBuilder`, so tests never meet
each other's orders.

## Planning and handover

Every sanity module folder has a `TEST_COVERAGE_PLAN.md` (what is covered, in Given/When/Then) and a `TEST_IMPLEMENTATION.md`
(the components and files that implement it). The templates are in `docs/05-templates/`. The component inventory is
`docs/03-api-reference/README.md`; the counts are in `docs/06-report/TEST_INVENTORY.md`. Run output goes to the git-ignored
`logs/`; journals (`journal/`) hold counts and conclusions only.

## Differences from the export kit this was modelled on

| Kit | Here | Why |
|-----|------|-----|
| Business tasks over technical tasks | One layer of domain tasks | Less indirection; the user chose to reconsider the split. |
| Interactions take CSS strings | Interactions take Targets | The locator policy: no selector outside `ui/locators/`. |
| `000_unit_test`, `001_smoke`, `002_sanity`, `003_e2e` | `003_integration` added, e2e is `004_e2e` | The tiers here include Integration. |
| HTML and JUnit reporters, Docker, CI templates, console logger | Not used | The repository is public: no uploaded artifacts, counts only in CI. |
| `docs/09-log/` | git-ignored `logs/` | Logs are never committed. |
