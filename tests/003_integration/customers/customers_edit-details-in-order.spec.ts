/**
 * @fileoverview Integration: Edit Customer Details under Billed To on an order (contract 5.2e, 2026-12-11 (e)).
 * @category Integration Tests
 *
 * Paired with the application change on the branch `feat/customer-address-book-and-dedup`.
 *
 * Each test makes a customer through an order of its own, opens that order and presses Edit, so the sheet has its boxes.
 * The seed customers are never changed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCustomerForm } from '../../../screenplay/questions/customers/TheCustomerForm';
import { TheOrderSheetCustomer } from '../../../screenplay/questions/customers/TheOrderSheetCustomer';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { CloseTheCustomerForm } from '../../../screenplay/tasks/customers/CloseTheCustomerForm';
import { FillTheCustomerForm } from '../../../screenplay/tasks/customers/FillTheCustomerForm';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenCustomerDetailsOnTheOrder } from '../../../screenplay/tasks/customers/OpenCustomerDetailsOnTheOrder';
import { SaveTheCustomer } from '../../../screenplay/tasks/customers/SaveTheCustomer';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { ChangeTheOrder } from '../../../screenplay/tasks/orders/ChangeTheOrder';
import { OpenTheOrderForEditing } from '../../../screenplay/tasks/orders/OpenTheOrderForEditing';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';
import { TypeTheBilledTo } from '../../../screenplay/tasks/orders/TypeTheBilledTo';

test.describe('Edit Customer Details on an order', { tag: ['@integration', '@needs-identity', '@customers', '@orders'] }, () => {
  // Every test makes a customer through an order first.
  test.slow();

  let alpha: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
  });

  test('Edit Customer Details is offered on a saved order being edited', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha));
    await when(manager).performs(OpenTheOrderForEditing.of(alpha));
    await then(manager).shouldSee(TheOrderSheetCustomer.offersEditCustomerDetails());
  });

  test('Edit Customer Details is not offered for a customer who was only just typed on a new order', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheOrdersList.now()).and(StartANewOrder.now());
    await when(manager).performs(TypeTheBilledTo.of(alpha));
    await then(manager).shouldSee(TheOrderSheetCustomer.doesNotOfferEditCustomerDetails());
  });

  test('the dialog is headed with the customer and holds their details', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheOrderForEditing.of(alpha));
    await when(manager).performs(OpenCustomerDetailsOnTheOrder.now());
    await then(manager)
      .shouldSee(TheOrderSheetCustomer.isOpenFor(alpha.name))
      .and(TheCustomerForm('dialog').holds({ company: alpha.name, phone: alpha.phone }))
      .and(TheCustomerForm('dialog').hasItsWordsAndButtons());
  });

  test('Escape closes the dialog without saving and gives the focus back', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheOrderForEditing.of(alpha)).and(OpenCustomerDetailsOnTheOrder.now());
    await when(manager).performs(CloseTheCustomerForm.withEscapeIn('dialog'));
    await then(manager).shouldSee(TheOrderSheetCustomer.closedAndGaveTheFocusBack()).and(TheOrderSheetCustomer.billsTo(alpha.name, alpha.phone));
  });

  test('Close closes the dialog without saving and gives the focus back', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheOrderForEditing.of(alpha)).and(OpenCustomerDetailsOnTheOrder.now());
    await when(manager).performs(CloseTheCustomerForm.in('dialog'));
    await then(manager).shouldSee(TheOrderSheetCustomer.closedAndGaveTheFocusBack()).and(TheOrderSheetCustomer.billsTo(alpha.name, alpha.phone));
  });

  test('saving updates Billed To and leaves the rest of the order as it was typed', async ({ manager }) => {
    const newName = `${alpha.name} Two`;
    const newPhone = `8${String(Math.floor(Math.random() * 1e7)).padStart(7, '0')}`;
    await given(manager)
      .wasAbleTo(MakeACustomer.named(alpha))
      .and(OpenTheOrderForEditing.of(alpha))
      .and(ChangeTheOrder.to({ address: '9 Typed Road', item: 'Typed item' }))
      .and(OpenCustomerDetailsOnTheOrder.now());
    await when(manager).performs(FillTheCustomerForm.in('dialog').with({ company: newName, phone: newPhone }), SaveTheCustomer.in('dialog'));
    await then(manager).shouldSee(TheOrderSheetCustomer.billsTo(newName, newPhone)).and(TheOrderSheetCustomer.keepsWhatWasTyped('9 Typed Road', 'Typed item'));
  });
});
