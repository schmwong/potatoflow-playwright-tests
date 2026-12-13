/**
 * @fileoverview Sanity: who is offered Change customer on a draft invoice, and what its dialog says before anything is changed
 * (contract 5.5.5, 2026-12-13 (a)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/draft-invoice-rebilling-and-billed-to-wording`.
 *
 * A manager on a plain draft with an order is offered it; a viewer and an issued invoice are not. The dialog asks for a
 * customer first, says what will happen once one is chosen, and Cancel changes nothing. The seed's Beta Foods draft is
 * only looked at; the tests that change anything make a customer of their own through an order.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheDraftInvoice } from '../../../screenplay/questions/invoices/TheDraftInvoice';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { ChooseTheCustomerForTheDraft } from '../../../screenplay/tasks/invoices/ChooseTheCustomerForTheDraft';
import { MakeAnIssuedInvoice } from '../../../screenplay/tasks/invoices/MakeAnIssuedInvoice';
import { OpenTheChangeCustomerDialog } from '../../../screenplay/tasks/invoices/OpenTheChangeCustomerDialog';
import { OpenTheInvoice } from '../../../screenplay/tasks/invoices/OpenTheInvoice';
import { PressInTheChangeCustomerDialog } from '../../../screenplay/tasks/invoices/PressInTheChangeCustomerDialog';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SubmitANewOrder } from '../../../screenplay/tasks/orders/SubmitANewOrder';

const seedDraft: Customer = { name: 'Beta Foods', phone: '', address: '' };

test.describe('Change customer on a draft invoice: who is offered it and what it says', { tag: ['@sanity', '@needs-identity', '@invoices', '@customers'] }, () => {
  // The tests that change or issue make an order through the screens first.
  test.slow();

  let alpha: Customer;
  let beta: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
    beta = CustomerBuilder.named('Beta');
  });

  const aDraftOfAlphaIsOpen = () => [
    OpenTheApp.now(),
    OpenTheOrdersList.now(),
    SubmitANewOrder.for({ customer: beta, item: 'E2E item B' }),
    SubmitANewOrder.for({ customer: alpha, item: 'E2E item A' }),
    OpenTheApp.now(),
    OpenTheInvoicesList.now(),
    OpenTheInvoice.draftOf(alpha),
  ];

  test('a manager is offered Change customer on a draft with an order', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheInvoicesList.now());
    await when(manager).performs(OpenTheInvoice.draftOf(seedDraft));
    await then(manager).shouldSee(TheDraftInvoice.offersChangeCustomer());
  });

  test('a viewer is not offered Change customer', async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now(), OpenTheInvoicesList.now());
    await when(viewer).performs(OpenTheInvoice.draftOf(seedDraft));
    await then(viewer).shouldSee(TheDraftInvoice.offersNoChangeCustomer());
  });

  test('an issued invoice is not offered Change customer', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeAnIssuedInvoice.for({ customer: alpha, item: 'E2E item A' }));
    await then(manager).shouldSee(TheDraftInvoice.offersNoChangeCustomer());
  });

  test('the dialog says who the draft is billed to now and asks for a customer, with nothing to confirm yet', async ({ manager }) => {
    await given(manager).wasAbleTo(...aDraftOfAlphaIsOpen());
    await when(manager).performs(OpenTheChangeCustomerDialog.now());
    await then(manager).shouldSee(TheDraftInvoice.dialogAsksWhoToBill(alpha.name));
  });

  test('a customer is chosen: the dialog says the order will be billed to them too and that the numbers stay the same', async ({ manager }) => {
    await given(manager).wasAbleTo(...aDraftOfAlphaIsOpen()).and(OpenTheChangeCustomerDialog.now());
    await when(manager).performs(ChooseTheCustomerForTheDraft.named(beta.name));
    await then(manager).shouldSee(TheDraftInvoice.dialogSaysTheOrderWillBeBilledTo(beta.name));
  });

  test('Cancel closes the dialog and the draft stays billed to the same customer', async ({ manager }) => {
    await given(manager).wasAbleTo(...aDraftOfAlphaIsOpen()).and(OpenTheChangeCustomerDialog.now(), ChooseTheCustomerForTheDraft.named(beta.name));
    await when(manager).performs(PressInTheChangeCustomerDialog.cancel());
    await then(manager).shouldSee(TheDraftInvoice.isStillBilledTo(alpha.name));
  });
});
