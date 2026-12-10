# [Feature name]: test implementation plan

**Feature category:** [for example: customer lock on ticks]
**Test suite:** [for example: Sanity (`tests/002_sanity/<module>/`)]
**Status:** Not started / In progress / Complete
**Date:** [created] / **Last updated:** [updated]

## Overview

Implements the [feature] coverage plan with the Screenplay pattern: Spec, Tasks, Interactions, Abilities; Questions, Checks.

- **Total test cases:** [n] in [m] spec files
- **Depends on:** [fixtures, existing tasks and locators, test data]

Pattern compliance:

- No raw Playwright and no selector in a spec file.
- Self-validating Questions (`Question<void>`) built with `Observation.that(...)` from Checks.
- Tasks in product-owner language, grouped by domain; Interactions take a Target from `screenplay/ui/locators/`.
- One When and one Then per test or step; preconditions in Given with `.and(...)`.

## Components to create

### Tasks (`screenplay/tasks/<domain>/`)

| Task | Factory | Purpose | Composes |
|------|---------|---------|----------|
| `[TaskName]` | `.[method]([param])` | [what the person does] | [interactions and other tasks] |

### Questions (`screenplay/questions/<domain>/`)

| Question | Factory | Asserts | Composes |
|----------|---------|---------|----------|
| `[Name]` | `.[method]([param])` | [what it checks] | [checks] |

### Checks (`screenplay/checks/`)

| Check | Factory | Verifies |
|-------|---------|----------|
| `[CheckName]` | `.of(target, what).[mode]()` | [one thing] |

### Locators (`screenplay/ui/locators/`)

| Locator | Contract id |
|---------|-------------|
| `[name]` | `[data-testid]` |

### Existing components to reuse

| Component | Layer | Factory |
|-----------|-------|---------|
| `Click` | Interaction | `.on(target, what)` |

## Spec file plan

### `{domain}_{feature}.spec.ts`

**Location:** `tests/{tier}/{module}/`  **Tags:** `@[tier]`, `@[domain]`  **Fixture:** `manager`

| # | Test name | Given / When / Then | Components |
|---|-----------|---------------------|------------|
| 1 | [name] | Given X / When Y / Then Z | [task, question] |

## Implementation order

1. Locators, then new Interactions.
2. Tasks.
3. Checks, then Questions.
4. Spec files.
5. `npm run typecheck`, `npm run check`, then a run through the harness (output to `logs/`).
