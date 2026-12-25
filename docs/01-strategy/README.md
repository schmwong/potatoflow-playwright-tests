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

## Which layer proves what

The two repositories share one rule, written in `docs/contract/testing-pyramid.md` (Accepted 2026-12-19): **a behaviour is proved at the
lowest layer that can show it; only what no lower layer can show is proved in a browser.** The app proves arithmetic, rounding, limits,
validation and the wording of refusals below the browser. A test here shows that the screen carries a rule **once**, with one example
for each kind of rule, and earns its place by something only the whole shows: a test id and a visible word, what a role sees or may do,
focus, layout and touch-target size, navigation, the wiring between screen, worker and server. The shape follows: more sanity tests (one
rule each) than integration tests, more integration tests than e2e journeys; a feature adds mostly sanity tests and at most one or two
journeys. A test that fails in a full run and passes alone is a defect to reproduce low down, not to retry. The inventory records the
counts per tier and the suite time with every paired pull request.

## The pull-request gate

How the gate is started, the inputs of this repository's `app-gate` workflow (`.github/workflows/app-gate.yml`) and how the application repository reads its result and posts the one status (`playwright/e2e`, counts only) are written in `docs/contract/pr-gate.md` (Accepted 2026-12-25; poll-only since 2026-12-25 (d)). In short: a pull request is gated on the smoke tier plus the specs the matched branch adds or changes, never the full suite; the tests come from the branch with the same name as the application branch, otherwise `main`; only standard `ubuntu-latest` runners are used; and the status stays advisory until the gate has run green on `main`.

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

The harness gives one throw-away server and database per run on a loopback address. HTTP specs reach the server as a seeded person
with the `Authorization` header in `E2E_AUTH_<PERSON>` (HTTP only).

A **signed-in browser** is made the real way (contract section 3, "Signing a browser in"): `EnrolDevice` asks the run's enrolment
helper (`E2E_CONTROL_URL`, the `UseControlApi` ability) to open a pairing window, opens the app, reads `setup-code`, approves it,
and picks the person's tile. It cannot be saved and replayed: the device keys are non-extractable `CryptoKey`s, the token rotates and
the data lives in OPFS, none of which `storageState` carries. So:

- **One context and one page per (worker, person)**, enrolled on first use and kept for the whole worker
  (`screenplay/fixtures/enrolment.fixture.ts`: `annaPage`, `benPage`, `vicPage`, `adminPage`, `meiPage`, `managerPage`). The server allows
  about six enrolments a minute and the admin once per run; a worker restarted after a failure enrols again.
- **A new actor per test** (`manager`, `viewer` in `test-fixtures.ts`, as the kit's actor fixtures), on that page, after
  `BrowseTheWeb.startAfresh()` has left the app, forgotten the view preferences and dropped any emulated motion. Each test opens the app
  in its Given; a set-up browser opens on the picker, so `OpenTheApp` and `ReloadThePage` pick the person again.
- **The OPFS lock**: one PotatoFlow page per context. `PickTheProfile` waits for the sync line to read "Up to date" before a test
  goes on, and `WaitForTheAppToOpen` presses the product's Retry if a load still meets "PotatoFlow could not open.".
- The **visitor** keeps a fresh context per test: it is the browser nobody is set up on.

In the seven-year world (`npm run e2e:serve:uat`) the manager is Mei, not Anna, and enrolment waits for the first sync.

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
