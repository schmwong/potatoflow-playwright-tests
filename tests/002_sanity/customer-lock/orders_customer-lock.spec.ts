/**
 * @fileoverview Sanity: ticking a delivery order locks the list to one customer (contract 5.2b, "Customer lock on
 * ticks", 2026-12-10 (d)).
 * @category Sanity Tests
 *
 * Wide window with a mouse. Only a delivery order on a draft invoice has a tick box. Ticking, gathering and
 * letting go write nothing. The run makes its own customers, so tests never meet each other's orders.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCards, TheCustomerLock, TheGatheredGroup, TheMoveBar } from '../../../screenplay/questions/orders/TheCustomerLock';
import { TheOrderList } from '../../../screenplay/questions/orders/TheOrderList';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { NoteHowManyCardsHaveGlided } from '../../../screenplay/tasks/orders/NoteHowManyCardsHaveGlided';
import { NoteTheCardOrder } from '../../../screenplay/tasks/orders/NoteTheCardOrder';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';
import { ClearTheSelection } from '../../../screenplay/tasks/ticks/ClearTheSelection';
import { MoveTickedToTheOtherDraft } from '../../../screenplay/tasks/ticks/MoveTickedToTheOtherDraft';
import { TickOrder } from '../../../screenplay/tasks/ticks/TickOrder';
import { UntickTheLastTickedOrder } from '../../../screenplay/tasks/ticks/UntickTheLastTickedOrder';
import { AskTheBrowserForMotion } from '../../../screenplay/tasks/view/AskTheBrowserForMotion';

test.describe('Customer lock on ticks', { tag: ['@sanity', '@needs-identity', '@orders'] }, () => {
  let alpha: Customer;
  let beta: Customer;

  // Background: the manager has 2 orders for Alpha and 1 for Beta, and has the delivery orders open.
  test.beforeEach(async ({ manager }) => {
    alpha = CustomerBuilder.named('Alpha');
    beta = CustomerBuilder.named('Beta');
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1', quantity: 1 }))
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 2', quantity: 2, existingCustomer: true }))
      .and(SubmitANewOrder.for({ customer: beta, item: 'E2E item 1', quantity: 1 }))
      .and(OpenTheApp.now())
      .and(OpenTheOrdersList.now());
  });

  test("the first tick greys every other customer's cards", async ({ manager }) => {
    await when(manager).performs(TickOrder.firstOf(alpha));
    await then(manager).shouldSee(TheCustomerLock.greysOutTheOrdersOf(beta)).and(TheCustomerLock.leavesTheOrdersOfAlone(alpha));
  });

  test("the customer's other draft-invoice orders are gathered under a sticky header", async ({ manager }) => {
    await when(manager).performs(TickOrder.firstOf(alpha));
    await then(manager)
      .shouldSee(TheGatheredGroup.isAtTheTopOfTheList())
      .and(TheGatheredGroup.saysItIsChoosingOrdersFor(alpha))
      .and(TheGatheredGroup.holds(2).ordersOf(alpha))
      .and(TheGatheredGroup.holds(0).ordersOf(beta));
  });

  test('later ticks move nothing', async ({ manager }) => {
    await given(manager).wasAbleTo(TickOrder.firstOf(alpha)).and(NoteTheCardOrder.now());
    await when(manager).performs(TickOrder.secondOf(alpha));
    await then(manager).shouldSee(TheOrderList.hasTheCardsInTheNotedOrder()).and(TheMoveBar.counts(2));
  });

  test('the cards glide to the group when motion is allowed', async ({ manager }) => {
    await given(manager).wasAbleTo(AskTheBrowserForMotion.normal()).and(NoteHowManyCardsHaveGlided.now());
    await when(manager).performs(TickOrder.firstOf(alpha));
    await then(manager).shouldSee(TheCards.hadCardsGlideSinceNoted());
  });

  test('no card glides when the person asks for reduced motion', async ({ manager }) => {
    await given(manager).wasAbleTo(AskTheBrowserForMotion.reduced()).and(NoteHowManyCardsHaveGlided.now());
    await when(manager).performs(TickOrder.firstOf(alpha));
    await then(manager).shouldSee(TheCards.hadNoCardGlideSinceNoted()).and(TheGatheredGroup.isAtTheTopOfTheList());
  });

  test('the lock lets go when the last ticked order is unticked', async ({ manager }) => {
    await given(manager).wasAbleTo(TickOrder.firstOf(alpha));
    await when(manager).performs(UntickTheLastTickedOrder.now());
    await then(manager).shouldSee(TheCustomerLock.hasLetGo());
  });

  test('the lock lets go when the selection is cleared', async ({ manager }) => {
    await given(manager).wasAbleTo(TickOrder.firstOf(alpha));
    await when(manager).performs(ClearTheSelection.now());
    await then(manager).shouldSee(TheCustomerLock.hasLetGo());
  });

  test("the lock lets go when the order is moved to the customer's other draft invoice", async ({ manager }) => {
    await given(manager).wasAbleTo(TickOrder.firstOf(alpha));
    await when(manager).performs(MoveTickedToTheOtherDraft.now());
    await then(manager).shouldSee(TheCustomerLock.hasLetGo());
  });

  test('the move bar offers both moves and no longer carries the old hint', async ({ manager }) => {
    await when(manager).performs(TickOrder.firstOf(alpha));
    await then(manager).shouldSee(TheMoveBar.offersMoveToExistingDraft()).and(TheMoveBar.offersNewSoloDrafts()).and(TheMoveBar.hasNoOldHint());
  });

  test('a customer with no other open draft cannot be moved to an existing draft', async ({ manager }) => {
    await when(manager).performs(TickOrder.firstOf(beta));
    await then(manager).shouldSee(TheMoveBar.disablesMoveToExistingDraft()).and(TheMoveBar.saysTheCustomerHasNoOtherOpenDraft());
  });
});
