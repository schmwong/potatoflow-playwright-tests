/**
 * @fileoverview Sanity: pick-first Billed To on a new order: a customer nobody picked is refused, Add New Customer is the
 * last row of the type-ahead, and a customer typed in full counts as picked (contract 5.2f, 2026-12-11 (f)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/pick-first-billed-to-and-do-move-warning`.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheBilledTo } from '../../../screenplay/questions/customers/TheBilledTo';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { FillTheOrderBody } from '../../../screenplay/tasks/orders/FillTheOrderBody';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';
import { SubmitTheOrder } from '../../../screenplay/tasks/orders/SubmitTheOrder';
import { TypeTheBilledTo } from '../../../screenplay/tasks/orders/TypeTheBilledTo';
import { Fill } from '../../../screenplay/interactions/Fill';
import { OrderSheetLocators } from '../../../screenplay/ui/locators/order-sheet';

test.describe('Pick-first Billed To', { tag: ['@sanity', '@needs-identity', '@customers', '@orders'] }, () => {
  // Some tests make a customer through an order first.
  test.slow();

  let alpha: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
  });

  test('a name and phone nobody has are refused on Submit, and nothing is saved', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now())
      .and(OpenTheOrdersList.now())
      .and(StartANewOrder.now())
      .and(TypeTheBilledTo.of(alpha))
      .and(FillTheOrderBody.for({ customer: alpha, item: 'E2E item 1' }));
    await when(manager).performs(SubmitTheOrder.now());
    await then(manager).shouldSee(TheBilledTo.refusedAnUnknownCustomer());
  });

  test('Add New Customer is the last row of the type-ahead and is not a customer row', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheOrdersList.now()).and(StartANewOrder.now());
    await when(manager).performs(Fill.field(OrderSheetLocators.billedName, 'the billed name').with('Acme'));
    await then(manager).shouldSee(TheBilledTo.offersAddNewCustomerLast(1));
  });

  test('the name and phone of a customer typed in full count as picked', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(MakeACustomer.named(alpha))
      .and(OpenTheOrdersList.now())
      .and(StartANewOrder.now())
      .and(TypeTheBilledTo.of(alpha))
      .and(FillTheOrderBody.for({ customer: alpha, item: 'E2E item 1' }));
    await when(manager).performs(SubmitTheOrder.now());
    await then(manager).shouldSee(TheBilledTo.orderWasSaved());
  });
});
