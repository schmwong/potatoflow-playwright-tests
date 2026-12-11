/**
 * @fileoverview End to end: a seed customer, which has no phone number at first, is picked on a new order and given a phone
 * number; Submit saves the phone number to that customer and makes no second customer (contract 5.2f, 2026-12-11 (f)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/pick-first-billed-to-and-do-move-warning`.
 *
 * This changes a seed customer, Lian Shan Temple, which no other test changes. Tests that read the seed customers (the
 * sanity Customers screen tests) run in an earlier project, and the local test world starts again with every run.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { PickACustomer } from '../../../screenplay/tasks/customers/PickACustomer';
import { SearchTheCustomers } from '../../../screenplay/tasks/customers/SearchTheCustomers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { FillTheOrderBody } from '../../../screenplay/tasks/orders/FillTheOrderBody';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';
import { SubmitTheOrder } from '../../../screenplay/tasks/orders/SubmitTheOrder';
import { TypeThePhoneUnderBilledTo } from '../../../screenplay/tasks/orders/TypeThePhoneUnderBilledTo';

test.describe('Picking a seed customer and giving them a phone number', { tag: ['@e2e', '@needs-identity', '@customers', '@orders'] }, () => {
  test.slow();

  test('Submit saves the phone number to the picked customer and makes no second one', async ({ manager }) => {
    const phone = CustomerBuilder.named('Temple').phone;
    await given(manager)
      .wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), StartANewOrder.now())
      .and(PickACustomer.named('Lian Shan Temple'))
      .and(TypeThePhoneUnderBilledTo.number(phone))
      .and(FillTheOrderBody.for({ customer: { name: 'Lian Shan Temple', phone, address: '1 Temple Road' }, item: 'E2E item 1' }))
      .and(SubmitTheOrder.andWaitForTheSave())
      .and(OpenTheApp.now())
      .and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for('Lian Shan Temple'));
    await then(manager).shouldSee(TheCustomers.listsOnly('Lian Shan Temple')).and(TheCustomers.showsThePhoneOf('Lian Shan Temple', phone));
  });
});
