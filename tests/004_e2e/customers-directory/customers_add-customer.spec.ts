/**
 * @fileoverview End to end: a customer is added straight from the Customers screen with + Add customer, with a company name, the
 * person to ask for and other names; it is saved at once, is found by its other names, and its page shows them (contract 5.2f
 * and 5.2h, 2026-12-12 (b)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/customers-directory-and-new-customer-dialog`.
 *
 * Each test adds a customer of its own, with names nobody else's has, so the search for the other names finds only that customer.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCustomerDetails } from '../../../screenplay/questions/customers/TheCustomerDetails';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { AddACustomerOnTheCustomersScreen } from '../../../screenplay/tasks/customers/AddACustomerOnTheCustomersScreen';
import { OpenTheCustomerPage } from '../../../screenplay/tasks/customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { SearchTheCustomers } from '../../../screenplay/tasks/customers/SearchTheCustomers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe('Adding a customer from the Customers screen', { tag: ['@e2e', '@needs-identity', '@customers'] }, () => {
  test.slow();

  /** A company with a person to ask for and other names; the other names are words nobody else's customer has. */
  const newCustomer = () => {
    const company = CustomerBuilder.named('Added');
    return {
      name: company.name,
      kind: 'company' as const,
      person: CustomerBuilder.named('Contact').name,
      aliases: CustomerBuilder.named('Aka').name,
      phone: company.phone,
      address: company.address,
    };
  };

  test('a customer added with + Add customer is saved at once and listed', async ({ manager }) => {
    const details = newCustomer();
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(AddACustomerOnTheCustomersScreen.with(details));
    await then(manager).shouldSee(TheCustomers.saidItAdded(details.name));
  });

  test('the customer is found by one of its other names', async ({ manager }) => {
    const details = newCustomer();
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now()).and(AddACustomerOnTheCustomersScreen.with(details));
    await when(manager).performs(SearchTheCustomers.for(details.aliases));
    await then(manager).shouldSee(TheCustomers.listsTheCustomer(details.name));
  });

  test("the customer's page shows the person to ask for and the other names", async ({ manager }) => {
    const details = newCustomer();
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now()).and(AddACustomerOnTheCustomersScreen.with(details));
    await when(manager).performs(OpenTheCustomerPage.of(details.name));
    await then(manager).shouldSee(TheCustomerDetails.showsThePersonAndTheOtherNames(details.person, details.aliases));
  });
});
