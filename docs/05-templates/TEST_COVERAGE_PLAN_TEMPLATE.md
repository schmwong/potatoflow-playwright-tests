# [Feature name]: test coverage plan

**Feature category:** [for example: customer lock on ticks]
**Test suite:** [for example: Sanity (`tests/002_sanity/<module>/`)]
**Source:** [the contract section and changelog entry that describe it]
**Total test cases:** [n]
**Date:** [created] / **Last updated:** [updated]

## Summary

[Two or three sentences: what the feature covers and the scope of the tests.]

## Test case inventory

| # | Test name | Priority | Given / When / Then | Status |
|---|-----------|----------|---------------------|--------|
| 1 | [name] | High | Given X, When Y, Then Z | Not started |

One When and one Then per test (or per `test.step`). Several preconditions go in Given, joined by "and".

## Given / When / Then mapping

### [Test name]

- **Given:** [preconditions]
- **When:** [the one action]
- **Then:** [the one outcome, possibly several observations]

**Decomposition:** Task `[TaskName]` (exists / create), Question `[QuestionName]` (exists / create), Check `[CheckName]`, Locators `[file]`.

## Component inventory check

| Component | Layer | Status | Notes |
|-----------|-------|--------|-------|
| `Click` | Interaction | Exists | |
| `[New component]` | [Task / Question / Check / Locator] | Create | [one line] |

## Fixture recommendation

| Scenario | Fixture | Notes |
|----------|---------|-------|
| A signed-in manager | `manager` | Anna (Mei in the seven-year world), enrolled once per worker; a new actor per test |
| A browser with nothing stored | `visitor` | Runs in every contract run |
| HTTP routes as a seeded person | `apiActor(person)` | Always possible in a contract run |

## Spec file structure

| File | Tests | Tags |
|------|-------|------|
| `{domain}_{feature}.spec.ts` | [n] | `@sanity`, `@[domain]` |

## Gaps and questions for the contract

[Anything the contract does not say that a test needs. Put it in the journal and ask for it to be added to `docs/contract/`; do not guess.]
