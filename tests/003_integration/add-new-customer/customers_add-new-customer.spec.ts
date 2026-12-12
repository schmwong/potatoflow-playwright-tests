/**
 * @fileoverview Integration: the Add New Customer dialog under Billed To: its words, how it closes, its three refusals,
 * adding a customer, and the two warnings about a customer that is already there (contract 5.2f, 2026-12-11 (f)).
 * @category Integration Tests
 *
 * Paired with the application changes on the branches `feat/pick-first-billed-to-and-do-move-warning` and
 * `feat/customers-directory-and-new-customer-dialog` (since which the name box is labelled "Company name" and the dialog has
 * Person's name and Other names).
 *
 * The customer is saved when the order is saved, so most tests stop at the dialog. A test that needs a customer to be
 * there already makes one through an order of its own; the seed customers are only looked at.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { NEW_CUSTOMER_REFUSALS, TheNewCustomerDialog } from '../../../screenplay/questions/customers/TheNewCustomerDialog';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { AddANewCustomer } from '../../../screenplay/tasks/customers/AddANewCustomer';
import { FillTheNewCustomer } from '../../../screenplay/tasks/customers/FillTheNewCustomer';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenAddNewCustomer } from '../../../screenplay/tasks/customers/OpenAddNewCustomer';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { PressInTheNewCustomerDialog } from '../../../screenplay/tasks/customers/PressInTheNewCustomerDialog';
import { SearchTheCustomers } from '../../../screenplay/tasks/customers/SearchTheCustomers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { FillTheOrderBody } from '../../../screenplay/tasks/orders/FillTheOrderBody';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';
import { SubmitTheOrder } from '../../../screenplay/tasks/orders/SubmitTheOrder';

test.describe('Add New Customer under Billed To', { tag: ['@integration', '@needs-identity', '@customers', '@orders'] }, () => {
  test.slow();

  let alpha: Customer;
  let beta: Customer;

  test.beforeEach(async () => {
    alpha = CustomerBuilder.named('Alpha');
    beta = CustomerBuilder.named('Beta');
  });

  /** A new order sheet, ready to type Billed To. */
  const onANewOrder = [OpenTheApp.now(), OpenTheOrdersList.now(), StartANewOrder.now()] as const;

  test('the dialog has its heading, labels, hint and buttons, and starts with what was typed under Billed To', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder);
    await when(manager).performs(OpenAddNewCustomer.for(beta));
    await then(manager).shouldSee(TheNewCustomerDialog.hasItsWordsAndButtons()).and(TheNewCustomerDialog.startsWith(beta.name, beta.phone));
  });

  test('Escape closes the dialog without adding and gives the focus back', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for(beta));
    await when(manager).performs(PressInTheNewCustomerDialog.escape());
    await then(manager).shouldSee(TheNewCustomerDialog.isClosedAndGaveTheFocusBack());
  });

  test('Close closes the dialog without adding', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for(beta));
    await when(manager).performs(PressInTheNewCustomerDialog.close());
    await then(manager).shouldSee(TheNewCustomerDialog.isClosedWithoutAdding());
  });

  test('a customer with no name is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for(beta));
    await when(manager).performs(FillTheNewCustomer.with({ name: '' }), PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.refuses(NEW_CUSTOMER_REFUSALS.noName));
  });

  test('a customer with no phone number is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for({ name: beta.name }));
    await when(manager).performs(PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.refuses(NEW_CUSTOMER_REFUSALS.noPhone));
  });

  test('a phone number of fewer than six digits is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for(beta));
    await when(manager).performs(FillTheNewCustomer.with({ phone: '12345' }), PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.refuses(NEW_CUSTOMER_REFUSALS.shortPhone));
  });

  test('adding a customer puts them under Billed To', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for(beta));
    await when(manager).performs(FillTheNewCustomer.with({ kind: 'person', address: beta.address }), PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.billsTo(beta.name, beta.phone));
  });

  test('a customer added is saved when the order is saved', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(...onANewOrder)
      .and(AddANewCustomer.named(beta))
      .and(FillTheOrderBody.for({ customer: beta, item: 'E2E item 1' }))
      .and(SubmitTheOrder.andWaitForTheSave())
      .and(OpenTheApp.now())
      .and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for(beta.name));
    await then(manager).shouldSee(TheCustomers.listsOnly(beta.name));
  });

  test('the same name and phone as a customer already here are refused, with only Use this customer', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha), OpenTheOrdersList.now(), StartANewOrder.now());
    await when(manager).performs(OpenAddNewCustomer.for(alpha), PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.saysTheCustomerIsAlreadyHere(alpha.name));
  });

  test('Use this customer on the exact match puts that customer under Billed To', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha), OpenTheOrdersList.now(), StartANewOrder.now(), OpenAddNewCustomer.for(alpha), PressInTheNewCustomerDialog.add());
    await when(manager).performs(PressInTheNewCustomerDialog.useThatCustomer());
    await then(manager).shouldSee(TheNewCustomerDialog.billsTo(alpha.name, alpha.phone));
  });

  test('the same phone number under another name warns of a like customer, with Add anyway', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha), OpenTheOrdersList.now(), StartANewOrder.now());
    await when(manager).performs(OpenAddNewCustomer.for({ name: beta.name, phone: alpha.phone }), PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.saysALikeCustomerIsHere(alpha.name));
  });

  test('Add anyway adds the like customer under Billed To', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha), OpenTheOrdersList.now(), StartANewOrder.now(), OpenAddNewCustomer.for({ name: beta.name, phone: alpha.phone }), PressInTheNewCustomerDialog.add());
    await when(manager).performs(PressInTheNewCustomerDialog.addAnyway());
    await then(manager).shouldSee(TheNewCustomerDialog.billsTo(beta.name, alpha.phone));
  });

  test('a like name warns of the customer, with Add anyway', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder);
    await when(manager).performs(OpenAddNewCustomer.for({ name: 'Acme', phone: beta.phone }), PressInTheNewCustomerDialog.add());
    await then(manager).shouldSee(TheNewCustomerDialog.saysALikeCustomerIsHere('Acme Trading'));
  });

  test('Use this customer on a like name puts the customer under Billed To', async ({ manager }) => {
    await given(manager).wasAbleTo(...onANewOrder).and(OpenAddNewCustomer.for({ name: 'Acme', phone: beta.phone })).and(PressInTheNewCustomerDialog.add());
    await when(manager).performs(PressInTheNewCustomerDialog.useThatCustomer());
    await then(manager).shouldSee(TheNewCustomerDialog.billsTo('Acme Trading', ''));
  });
});
