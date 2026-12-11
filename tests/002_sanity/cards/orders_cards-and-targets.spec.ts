/**
 * @fileoverview Sanity: list cards read in the right order and are easy to press (contract 5.2b and 5.2d,
 * 2026-12-10 (d)): the customer first, one line of figures, no second status line, and buttons and tick boxes of
 * at least 48 px.
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheInvoices } from '../../../screenplay/questions/invoices/TheInvoices';
import { TheMoveBar } from '../../../screenplay/questions/orders/TheCustomerLock';
import { TheOrderCard } from '../../../screenplay/questions/orders/TheOrderCard';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';
import { TickOrder } from '../../../screenplay/tasks/ticks/TickOrder';

test.describe('List cards and touch targets', { tag: ['@sanity', '@needs-identity', '@orders'] }, () => {
  let alpha: Customer;

  // Background: the manager has 2 orders for Alpha and is on the first screen.
  test.beforeEach(async ({ manager }) => {
    alpha = CustomerBuilder.named('Alpha');
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1', quantity: 1 }))
      .and(SubmitANewOrder.for({ customer: alpha, item: 'E2E item 2', quantity: 2, existingCustomer: true }))
      .and(OpenTheApp.now());
  });

  test('a card names who is billed first, large and bold', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderCard.of(alpha).hasAHeadlineAtLeast18PxAndBold());
  });

  test('a card has one status badge and no second status line', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderCard.of(alpha).showsItsStatusOnce());
  });

  test('a card has one line of figures with a formatted date', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderCard.of(alpha).hasALineWithItsNumberDateAndItemCount());
  });

  test('the tick box sits in a 48 px square', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderCard.of(alpha).hasATickBoxAtLeast48By48());
  });

  test('card buttons are at least 48 px high and 8 px apart', async ({ manager }) => {
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderCard.everyCardOf(alpha).hasButtonsAtLeast48High()).and(TheOrderCard.of(alpha).hasButtonsAtLeast8PxApart());
  });

  test("the move bar's buttons are at least 48 px high", async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheOrdersList.now());
    await when(manager).performs(TickOrder.firstOf(alpha));
    await then(manager).shouldSee(TheMoveBar.hasEveryButtonAtLeast48High());
  });

  test('an invoice card has no note that repeats its badge', async ({ manager }) => {
    await when(manager).performs(OpenTheInvoicesList.now());
    await then(manager).shouldSee(TheInvoices.carryNoNoteThatRepeatsTheirBadge());
  });
});
