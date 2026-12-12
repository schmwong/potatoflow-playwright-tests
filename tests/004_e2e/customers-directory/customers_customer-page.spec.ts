/**
 * @fileoverview End to end: a press on a row of the Customers list opens the customer's page, which is read only; Edit is on that
 * page (not on the row), Close returns to the page and Save returns to the list (contract 5.2h, 2026-12-12 (b)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/customers-directory-and-new-customer-dialog`.
 *
 * The seed customers are only looked at; the one test that saves makes a customer of its own through an order.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCustomerDetails } from '../../../screenplay/questions/customers/TheCustomerDetails';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { CloseTheCustomerForm } from '../../../screenplay/tasks/customers/CloseTheCustomerForm';
import { EditTheCustomer } from '../../../screenplay/tasks/customers/EditTheCustomer';
import { FillTheCustomerForm } from '../../../screenplay/tasks/customers/FillTheCustomerForm';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenTheCustomerPage } from '../../../screenplay/tasks/customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { SaveTheCustomer } from '../../../screenplay/tasks/customers/SaveTheCustomer';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe("A customer's page on the Customers screen", { tag: ['@e2e', '@needs-identity', '@customers'] }, () => {
  // The test that saves makes a customer through an order first.
  test.slow();

  test("a press on a row opens the customer's page, read only, with Edit for a manager", async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(OpenTheCustomerPage.of('Acme Trading'));
    await then(manager).shouldSee(TheCustomerDetails.isOpenFor('Acme Trading', 'ACME')).and(TheCustomerDetails.offersEdit());
  });

  test("Close in the form returns to the customer's page and saves nothing", async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now()).and(EditTheCustomer.named('Acme Trading'));
    await when(manager).performs(CloseTheCustomerForm.in('screen'));
    await then(manager).shouldSee(TheCustomerDetails.isBackWithNothingSaved());
  });

  test('Save in the form returns to the list and says the details were saved', async ({ manager }) => {
    const alpha = CustomerBuilder.named('Alpha');
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheCustomers.now()).and(EditTheCustomer.named(alpha.name));
    await when(manager).performs(FillTheCustomerForm.in('screen').with({ address: '7 Saved Lane' }), SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomers.isBackOnTheListAfterASave()).and(TheCustomers.saidItSaved(alpha.name));
  });

  test("a viewer sees the customer's page and no Edit button", async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(viewer).performs(OpenTheCustomerPage.of('Acme Trading'));
    await then(viewer).shouldSee(TheCustomerDetails.offersNoEdit());
  });

  test('a viewer has no + Add customer on the list', async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheCustomers.now());
    await then(viewer).shouldSee(TheCustomers.offersNoAdd());
  });
});
