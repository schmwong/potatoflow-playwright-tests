/**
 * @fileoverview End to end: Change customer on a plain draft invoice. An invoice never changes customer, so the draft is replaced by
 * a new draft for the chosen customer; the order moves onto it with its DO number, and the old draft leaves the list
 * (contract 5.5.5, 2026-12-13 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/draft-invoice-rebilling-and-billed-to-wording`.
 *
 * Each test makes its own customers through orders (3 x $5.00 = $15.00 on the draft that is changed), so the sums and the
 * DO number of the order are known. A customer that already exists gets a draft of its own from its own order, so after
 * a change it has two drafts: its own and the new one.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheDraftInvoice } from '../../../screenplay/questions/invoices/TheDraftInvoice';
import { TheInvoices } from '../../../screenplay/questions/invoices/TheInvoices';
import { TheOrderCard } from '../../../screenplay/questions/orders/TheOrderCard';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { AddTheCustomerForTheDraft } from '../../../screenplay/tasks/invoices/AddTheCustomerForTheDraft';
import { ChooseTheCustomerForTheDraft } from '../../../screenplay/tasks/invoices/ChooseTheCustomerForTheDraft';
import { GoBackFromTheInvoice } from '../../../screenplay/tasks/invoices/GoBackFromTheInvoice';
import { OpenTheChangeCustomerDialog } from '../../../screenplay/tasks/invoices/OpenTheChangeCustomerDialog';
import { OpenTheInvoice } from '../../../screenplay/tasks/invoices/OpenTheInvoice';
import { PressInTheChangeCustomerDialog } from '../../../screenplay/tasks/invoices/PressInTheChangeCustomerDialog';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';

test.describe('Change customer on a draft invoice', { tag: ['@e2e', '@needs-identity', '@invoices', '@customers'] }, () => {
  // Each test makes one or two orders through the screens before the step under test.
  test.slow();

  let alpha: Customer;
  let beta: Customer;
  let gamma: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
    beta = CustomerBuilder.named('Beta');
    gamma = CustomerBuilder.named('Gamma');
  });

  /** Beta is made first, so the last order made (the one whose number is remembered) is Alpha's. */
  const alphaAndBetaHaveOrders = () => [
    OpenTheApp.now(),
    OpenTheOrdersList.now(),
    SubmitANewOrder.for({ customer: beta, item: 'E2E item B' }),
    SubmitANewOrder.for({ customer: alpha, item: 'E2E item A', quantity: 3, unitPrice: 5, existingCustomer: false }),
    OpenTheApp.now(),
    OpenTheInvoicesList.now(),
    OpenTheInvoice.draftOf(alpha),
  ];

  test('an existing customer is picked: the screen shows a new draft for them, with the order and its total', async ({ manager }) => {
    await given(manager).wasAbleTo(...alphaAndBetaHaveOrders()).and(OpenTheChangeCustomerDialog.now());
    await when(manager).performs(ChooseTheCustomerForTheDraft.named(beta.name), PressInTheChangeCustomerDialog.confirm());
    await then(manager).shouldSee(TheDraftInvoice.isNowBilledTo(beta.name)).and(TheDraftInvoice.holdsTheOrderJustMadeFor('$15.00'));
  });

  test('a new customer is added in the dialog: the screen shows a new draft for them, with the order and its total', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), SubmitANewOrder.for({ customer: alpha, item: 'E2E item A', quantity: 3, unitPrice: 5 }))
      .and(OpenTheApp.now(), OpenTheInvoicesList.now(), OpenTheInvoice.draftOf(alpha), OpenTheChangeCustomerDialog.now());
    await when(manager).performs(AddTheCustomerForTheDraft.named(gamma), PressInTheChangeCustomerDialog.confirm());
    await then(manager).shouldSee(TheDraftInvoice.isNowBilledTo(gamma.name)).and(TheDraftInvoice.holdsTheOrderJustMadeFor('$15.00'));
  });

  test('Back from the new draft lands on the list, where the old draft is gone and the new one is', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(...alphaAndBetaHaveOrders())
      .and(OpenTheChangeCustomerDialog.now(), ChooseTheCustomerForTheDraft.named(beta.name), PressInTheChangeCustomerDialog.confirm());
    await when(manager).performs(GoBackFromTheInvoice.now());
    await then(manager)
      .shouldSee(TheInvoices.isBackOnTheList())
      .and(TheInvoices.ofTheCustomer(alpha).hasNoDraft())
      .and(TheInvoices.ofTheCustomer(beta).hasDrafts(2));
  });

  test('the order is now billed to the new customer with the DO number it was made with, and is on a draft invoice', async ({ manager }) => {
    await given(manager)
      .wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), SubmitANewOrder.for({ customer: alpha, item: 'E2E item A' }))
      .and(OpenTheApp.now(), OpenTheInvoicesList.now(), OpenTheInvoice.draftOf(alpha), OpenTheChangeCustomerDialog.now())
      .and(AddTheCustomerForTheDraft.named(gamma), PressInTheChangeCustomerDialog.confirm());
    await when(manager).performs(OpenTheApp.now(), OpenTheOrdersList.now());
    await then(manager)
      .shouldSee(TheOrderCard.of(gamma).stillHasTheNumberItWasMadeWith())
      .and(TheOrderCard.of(gamma).isOnADraftInvoice())
      .and(TheOrderCard.noneOf(alpha));
  });
});
