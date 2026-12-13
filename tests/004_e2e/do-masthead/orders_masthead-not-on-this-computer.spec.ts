/**
 * @fileoverview End to end: an order whose masthead has not reached the computer (seven-year world). The sheet and the paper view
 * say so and cannot print, a save is refused unless Our letterhead is picked, and everything is back once the directory arrives
 * (contract 5.2j, 2026-12-13 (c) and (d); the recipe is in the seed section of 3: "A browser that has not received a masthead").
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-do-sheet-and-uat-seed`.
 *
 * The recipe needs the seven-year world (the small world has no masthead), so every test is skipped in the small world; run them
 * with `npm run e2e:serve:uat`. The manager, signed in the normal way, saves an order for a customer of a seeded masthead. A second
 * browser of the test's own is enrolled with its directory pull answering 503 from before the first page loads, so it holds the
 * order and the customer but not the masthead. The worker's own page is never given the failing route.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheOrderMasthead } from '../../../screenplay/questions/order-masthead/TheOrderMasthead';
import type { Customer } from '../../../screenplay/support/data/customers';
import { MEMORY } from '../../../screenplay/support/memory';
import { ChooseTheOrdersMasthead } from '../../../screenplay/tasks/order-masthead/ChooseTheOrdersMasthead';
import { OpenTheOrderNumbered } from '../../../screenplay/tasks/order-masthead/OpenTheOrderNumbered';
import { SubmitAnOrderFor } from '../../../screenplay/tasks/order-masthead/SubmitAnOrderFor';
import { WriteAnOrderFor } from '../../../screenplay/tasks/order-masthead/WriteAnOrderFor';
import { SubmitTheOrder } from '../../../screenplay/tasks/orders/SubmitTheOrder';
import { seedWorld } from '../../support/env';
import { customerOfMasthead, seededMastheadNamed } from '../../support/seed';

test.describe('An order whose masthead has not reached the computer', { tag: ['@e2e', '@needs-identity', '@orders'] }, () => {
  // Every test saves an order, then enrols a browser of its own in a world of 1,400 orders and waits for its first sync.
  test.setTimeout(600_000);

  test.beforeEach(() => {
    test.skip(seedWorld() !== 'uat', 'The recipe needs the seven-year world, which holds mastheads; the small world has none.');
  });

  /** A customer of the first seeded masthead, as the order sheet needs them (a delivery address is typed; the phone is on record or typed). */
  const aCustomerOfASeededMasthead = (): { customer: Customer; label: string; heading: string } => {
    const masthead = seededMastheadNamed('Evergreen Florist');
    return { customer: { name: customerOfMasthead(masthead, 0), phone: '6123 4567', address: '1 Delivery Lane' }, label: masthead.label, heading: masthead.heading };
  };

  test('a manager opens the saved order: the masthead is waiting, nothing is drawn at the head of the paper and Print is disabled', async ({ manager, freshBrowser }) => {
    const { customer } = aCustomerOfASeededMasthead();
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(customer));
    const number = manager.mustRecall<string>(MEMORY.lastOrderNumber);
    const { actor } = await freshBrowser.withoutTheDirectory.ofTheManager();
    await when(actor).performs(OpenTheOrderNumbered.of(number));
    await then(actor).shouldSee(TheOrderMasthead.isWaitingForTheMasthead());
  });

  test('a manager who writes a new order for the same customer is refused at Submit, and nothing is saved', async ({ manager, freshBrowser }) => {
    const { customer } = aCustomerOfASeededMasthead();
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(customer));
    const { actor } = await freshBrowser.withoutTheDirectory.ofTheManager();
    await given(actor).wasAbleTo(WriteAnOrderFor.the(customer));
    await when(actor).performs(SubmitTheOrder.now());
    await then(actor).shouldSee(TheOrderMasthead.newOrderIsWaitingForTheMasthead(), TheOrderMasthead.refusedTheSaveForWantOfTheMasthead());
  });

  test('picking Our letterhead lets that new order be saved', async ({ manager, freshBrowser }) => {
    const { customer } = aCustomerOfASeededMasthead();
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(customer));
    const { actor } = await freshBrowser.withoutTheDirectory.ofTheManager();
    await given(actor).wasAbleTo(WriteAnOrderFor.the(customer), ChooseTheOrdersMasthead.ourLetterhead());
    await when(actor).performs(SubmitTheOrder.andWaitForTheSave());
    await then(actor).shouldSee(TheOrderMasthead.wasSaved());
  });

  test('a viewer opens the saved order: the paper view says the masthead has not arrived and Print is disabled', async ({ manager, freshBrowser }) => {
    const { customer } = aCustomerOfASeededMasthead();
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(customer));
    const number = manager.mustRecall<string>(MEMORY.lastOrderNumber);
    const { actor } = await freshBrowser.withoutTheDirectory.ofTheViewer();
    await when(actor).performs(OpenTheOrderNumbered.of(number));
    await then(actor).shouldSee(TheOrderMasthead.paperViewIsWaitingForTheMasthead());
  });

  test('once the directory arrives, the manager reopens the saved order and the masthead is on the paper and Print works', async ({ manager, freshBrowser }) => {
    const { customer, label, heading } = aCustomerOfASeededMasthead();
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(customer));
    const number = manager.mustRecall<string>(MEMORY.lastOrderNumber);
    const { actor, bringTheDirectoryBack } = await freshBrowser.withoutTheDirectory.ofTheManager();
    await given(actor).wasAbleTo(OpenTheOrderNumbered.of(number));
    await when(actor).performs(bringTheDirectoryBack, OpenTheOrderNumbered.of(number));
    await then(actor).shouldSee(TheOrderMasthead.isBackWithTheMasthead(label, heading));
  });

  test("once the directory arrives, the viewer reopens the saved order and its paper carries the masthead", async ({ manager, freshBrowser }) => {
    const { customer, heading } = aCustomerOfASeededMasthead();
    await given(manager).wasAbleTo(SubmitAnOrderFor.the(customer));
    const number = manager.mustRecall<string>(MEMORY.lastOrderNumber);
    const { actor, bringTheDirectoryBack } = await freshBrowser.withoutTheDirectory.ofTheViewer();
    await given(actor).wasAbleTo(OpenTheOrderNumbered.of(number));
    await when(actor).performs(bringTheDirectoryBack, OpenTheOrderNumbered.of(number));
    await then(actor).shouldSee(TheOrderMasthead.paperViewIsBackWithTheMasthead(heading));
  });
});
