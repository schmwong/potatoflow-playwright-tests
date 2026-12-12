/**
 * @fileoverview Sanity: the Customers screen: the list and its search, a manager's edit and its refusals, and what a
 * viewer and an account admin see (contract 5.2e, 2026-12-11 (e)).
 * @category Sanity Tests
 *
 * Paired with the application changes on the branches `feat/customer-address-book-and-dedup` and
 * `feat/customers-directory-and-new-customer-dialog` (since which Edit is on the customer's page, not on each row).
 *
 * The seed customers are only looked at. A test that changes a customer changes one it made itself (a customer is added when
 * an order is made), so the seed and the other tests are never disturbed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { REFUSALS, TheCustomerForm } from '../../../screenplay/questions/customers/TheCustomerForm';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { CloseTheCustomerForm } from '../../../screenplay/tasks/customers/CloseTheCustomerForm';
import { EditTheCustomer } from '../../../screenplay/tasks/customers/EditTheCustomer';
import { FillTheCustomerForm } from '../../../screenplay/tasks/customers/FillTheCustomerForm';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { SaveTheCustomer } from '../../../screenplay/tasks/customers/SaveTheCustomer';
import { SearchTheCustomers } from '../../../screenplay/tasks/customers/SearchTheCustomers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe('The Customers screen', { tag: ['@sanity', '@needs-identity', '@customers'] }, () => {
  // Some tests make a customer through an order first.
  test.slow();

  let alpha: Customer;

  test.beforeEach(() => {
    alpha = CustomerBuilder.named('Alpha');
  });

  test('a manager sees the four seed customers with their codes, and no Edit button on the rows', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheCustomers.now());
    await then(manager).shouldSee(TheCustomers.listsTheSeedCustomers()).and(TheCustomers.hasNoEditButtonOnTheRows());
  });

  test('searching narrows the list to the customer searched for', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for('Acme'));
    await then(manager).shouldSee(TheCustomers.listsOnly('Acme Trading'));
  });

  test('a search with no match says so', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for('zzzz nobody'));
    await then(manager).shouldSee(TheCustomers.saysNoCustomerMatches());
  });

  test('Edit opens the form with the stored name in Company name and the other boxes empty', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now()).and(SearchTheCustomers.for('Acme'));
    await when(manager).performs(EditTheCustomer.named('Acme Trading'));
    await then(manager)
      .shouldSee(TheCustomerForm('screen').holds({ company: 'Acme Trading', person: '', aliases: '', phone: '', address: '' }))
      .and(TheCustomerForm('screen').hasItsWordsAndButtons());
  });

  test('Close leaves the form without saving', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now()).and(SearchTheCustomers.for('Acme')).and(EditTheCustomer.named('Acme Trading'));
    await when(manager).performs(CloseTheCustomerForm.in('screen'));
    await then(manager).shouldSee(TheCustomers.leftTheFormWithoutSaving());
  });

  test('saving an address says so and shows it on the row', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheCustomers.now()).and(SearchTheCustomers.for(alpha.name)).and(EditTheCustomer.named(alpha.name));
    await when(manager).performs(FillTheCustomerForm.in('screen').with({ address: '7 Saved Lane' }), SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomers.saidItSaved(alpha.name)).and(TheCustomers.showsTheAddressOf(alpha.name, '7 Saved Lane'));
  });

  test('saving with nothing changed says so', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheCustomers.now()).and(SearchTheCustomers.for(alpha.name)).and(EditTheCustomer.named(alpha.name));
    await when(manager).performs(SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomers.saidNothingChanged());
  });

  test('a customer with no name is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheCustomers.now()).and(SearchTheCustomers.for(alpha.name)).and(EditTheCustomer.named(alpha.name));
    await when(manager).performs(FillTheCustomerForm.in('screen').with({ company: '', person: '' }), SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomerForm('screen').refuses(REFUSALS.noName));
  });

  test('a customer who had a phone number cannot lose it', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheCustomers.now()).and(SearchTheCustomers.for(alpha.name)).and(EditTheCustomer.named(alpha.name));
    await when(manager).performs(FillTheCustomerForm.in('screen').with({ phone: '' }), SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomerForm('screen').refuses(REFUSALS.noPhone));
  });

  test('a phone number of fewer than six digits is refused', async ({ manager }) => {
    await given(manager).wasAbleTo(MakeACustomer.named(alpha)).and(OpenTheCustomers.now()).and(SearchTheCustomers.for(alpha.name)).and(EditTheCustomer.named(alpha.name));
    await when(manager).performs(FillTheCustomerForm.in('screen').with({ phone: '12345' }), SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomerForm('screen').refuses(REFUSALS.shortPhone));
  });

  test('another customer with the same name and phone number is refused', async ({ manager }) => {
    const beta = CustomerBuilder.named('Beta');
    await given(manager)
      .wasAbleTo(MakeACustomer.named(alpha))
      .and(MakeACustomer.named(beta))
      .and(OpenTheCustomers.now())
      .and(SearchTheCustomers.for(beta.name))
      .and(EditTheCustomer.named(beta.name));
    await when(manager).performs(FillTheCustomerForm.in('screen').with({ company: alpha.name, phone: alpha.phone }), SaveTheCustomer.in('screen'));
    await then(manager).shouldSee(TheCustomerForm('screen').refuses(REFUSALS.duplicate));
  });

  test('a viewer can look at the customers but not change them', async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheCustomers.now());
    await then(viewer).shouldSee(TheCustomers.canOnlyBeLookedAt());
  });

  test('an account admin has no Customers button', async ({ admin }) => {
    await when(admin).performs(OpenTheApp.now());
    await then(admin).shouldSee(TheCustomers.isNotOfferedOnThePeopleScreen());
  });
});
