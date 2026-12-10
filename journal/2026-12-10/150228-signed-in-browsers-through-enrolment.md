# Journal — Signed-in browser tests through the enrolment helper

**Date**: 2026-12-10
**Task**: Sign browsers in through the contract (e) enrolment helper and run the 47 signed-in browser specs
**Branch**: feat/running-numbers-and-leases
**Reporter**: E2E testing session
**Target environment**: Chrome desktop (1280 px), the small contract world

## Summary

Contract 2026-12-10 (e) added an enrolment helper (`E2E_CONTROL_URL`: `/enrol`, `/approve`, `/abandon`). The Screenplay layer now
signs a browser in the real way, once per worker and person, and the kit's `manager` / `viewer` actor fixtures sit on those pages.
All 47 signed-in specs run; the first live run showed three real test problems, which are fixed. The two `@pending` placeholders stay
skipped: their blockers are gone, but they are not written yet.

## Changes

| File / area | Change | Why |
|-------------|--------|-----|
| `docs/contract/e2e-contract.md` | Refreshed to 2026-12-10 (e) | Enrolment helper, signing a browser in |
| `screenplay/abilities/UseControlApi.ts` | New ability over the enrolment helper | `/enrol`, `/approve` (retried while the window opens), `/abandon` (never throws) |
| `screenplay/tasks/enrolment/EnrolDevice.ts`, `interactions/Pairing.ts`, `questions/enrolment/SetupCode.ts` | The four-step handshake | Abandons a window that was not approved; presses `setup-try-again` with a back-off |
| `screenplay/fixtures/enrolment.fixture.ts` | Worker-scoped enrolled pages `annaPage`, `benPage`, `vicPage`, `adminPage`, `meiPage`, `managerPage` | A signed-in browser cannot be stored (ADR below) |
| `screenplay/fixtures/test-fixtures.ts` | `manager`, `viewer` built on those pages, a new actor per test after `BrowseTheWeb.startAfresh()` | The specs keep their shape |
| `screenplay/fixtures/identities.ts` | Removed | Replaced by the enrolment fixture |
| `tasks/navigation/PickTheProfile.ts`, `WaitForTheAppToOpen.ts`; `OpenTheApp`, `ReloadThePage` | Pick the person again after every load; wait for the sync line to read "Up to date"; press the product's Retry on `startup-failed` | A set-up browser opens on `screen-picker`; leaving a screen during the first catch-up met the OPFS lock |
| `ui/locators/enrolment.ts` | Set-up, picker, landing, sync line and start-up locators | Moved `SetupLocators` here from `shell.ts` |
| `ui/locators/order-sheet.ts`, `tasks/orders/FillOrderSheet.ts`, `SubmitANewOrder.ts` | Fill `order-address`; read the saved DO number from `sheet-do-no` | The address is required; the number is given on submit |
| `checks/CheckText.ts` (`noMatchFits`) | No longer needs at least one note | Since (d) a desktop invoice card has a note only when it adds something |
| `tests/004_e2e/order-to-invoice` | `test.slow()` for the journeys; Undo voided now checks `invoice-restored-to` and issues the new draft from the list | Undo voided makes a new draft and leaves the voided invoice as it is |
| `tests/003_integration/pending` | Reasons updated: unblocked by (e), not written yet | Draft line ids and the seven-year world now exist |
| Docs | Strategy identity section, README, templates, plans, inventory, component reference | No stored browser state any more |
| `.gitignore` | `.playwright-mcp/` | A local inspection browser writes snapshots there |

## Decisions

- ADR: `docs/adr/2026-12-10/145415-sign-browsers-in-once-per-worker-through-the-enrolment-helper.md`
- The kit's actor fixtures were kept (no actor builder layer); neither the repo docs nor the kit has one.
- The two `@pending` tests stay `test.fixme`: writing them needs new tasks and, for the seven-year jump, a run on the UAT world.

## Verification

| Command | Log file | Result |
|---------|----------|--------|
| `npm run test:unit` | `logs/2026-12-10-unit-run3.log` | 19 passed |
| UI project, first run | `logs/2026-12-10-enrol-ui-run1.log` | stopped: signed-in tests timed out (OPFS lock after leaving the first screen) |
| UI project, second run | `logs/2026-12-10-enrol-ui-run2.log` | 50 passed, 2 failed, 2 skipped |
| Full suite, first run | `logs/2026-12-10-enrol-full-run1.log` | 196 passed, 1 failed, 2 skipped |
| E2E tier | `logs/2026-12-10-e2e-undo-run1.log` | 4 passed |
| Full suite, final run | `logs/2026-12-10-enrol-full-run2.log` | 197 passed, 0 failed, 2 skipped (199) |
| `npm run typecheck`, `npm run check` | n/a | pass |

## Progress Trend

| Iteration | Date | Passed | Failed | Skipped | Notes |
|-----------|------|--------|--------|---------|-------|
| Before | 2026-12-10 | 150 | 0 | 49 | No signed-in browser |
| Full run 1 | 2026-12-10 | 196 | 1 | 2 | Undo voided step |
| Full run 2 | 2026-12-10 | 197 | 0 | 2 | Only the two `@pending` skip |

## Constraints touched

- Public repo: no addresses, ports, pairing ids or page text in code, docs or this entry; logs stay in `logs/`.
- No application files were changed; the application was rebuilt locally (ignored build output only).

## Outstanding Items

- Write the two `@pending` tests (draft line edit shows on the delivery order; the seven-year jump with `orders-back-to-latest`).
- Run the signed-in suite on the seven-year world (`npm run e2e:serve:uat`) where the manager is Mei.
- The small world's seeded issued invoice number has the older `INV-YYYYMMDD-hhmmss` form; the tests do not depend on it.

## Next Steps

1. Write the draft-line-edit test with tasks over `invoice-editor-quantity-<i>` and `invoice-editor-save`.
2. Run `npm run e2e:serve:uat -- npm --prefix <this repo> run test -- --project=ui` and record the counts.
