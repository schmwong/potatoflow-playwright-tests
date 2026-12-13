/**
 * @fileoverview Sanity: one word for each person. Billed To is who pays, Delivery To is who gets the goods, and Ordered By is
 * only what prints on the DO. A new order explains the first two under their headings, and the order cards of a wide window
 * and of a phone say Billed To and Delivery To and never "Ordered by" (contract 2026-12-13 (a)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/draft-invoice-rebilling-and-billed-to-wording`.
 *
 * The printed invoice keeps "Bill To" and the printed DO keeps "Ordered By"; those are not asserted here.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheBilledToWording } from '../../../screenplay/questions/orders/TheBilledToWording';
import { TheOrderCard } from '../../../screenplay/questions/orders/TheOrderCard';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { OpenANewOrderOnAPhone } from '../../../screenplay/tasks/orders/OpenANewOrderOnAPhone';
import { OpenTheOrdersOnAPhone } from '../../../screenplay/tasks/orders/OpenTheOrdersOnAPhone';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';

test.describe('Billed To, Delivery To and Ordered By', { tag: ['@sanity', '@needs-identity', '@orders'] }, () => {
  // The card tests make an order through the screens first.
  test.slow();

  test('a new order explains under Billed To who pays and under Delivery To who gets the goods', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now());
    await when(manager).performs(StartANewOrder.now());
    await then(manager).shouldSee(TheBilledToWording.theNewOrderExplainsWhoPaysAndWhoGetsTheGoods());
  });

  test('the order form of a phone explains the same two things', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenANewOrderOnAPhone.now());
    await then(manager).shouldSee(TheBilledToWording.theNewOrderExplainsWhoPaysAndWhoGetsTheGoods());
  });

  test('a wide order card says Billed To for the customer and Delivery To for who gets the goods', async ({ manager }) => {
    const alpha = CustomerBuilder.named('Alpha');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1' }), OpenTheApp.now());
    await when(manager).performs(OpenTheOrdersList.now());
    await then(manager).shouldSee(TheOrderCard.of(alpha).namesWhoIsBilledAndWhoGetsTheGoods(alpha.name));
  });

  test("a phone's order card says Delivery To and Billed To, each with the customer", async ({ manager }) => {
    const alpha = CustomerBuilder.named('Alpha');
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), SubmitANewOrder.for({ customer: alpha, item: 'E2E item 1' }));
    await when(manager).performs(OpenTheOrdersOnAPhone.now());
    await then(manager).shouldSee(TheBilledToWording.thePhoneCardOfTheCustomerSaysBilledToAndDeliveryTo(alpha.name));
  });
});
