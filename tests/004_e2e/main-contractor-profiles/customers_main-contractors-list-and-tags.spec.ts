/**
 * @fileoverview End to end: where a masthead shows beyond the customer's page: the Main contractors filter and the Masthead tag on the
 * Customers screen, the tag in the Billed To type-ahead (and not in Delivery To), the Action Centre entry, and what a viewer sees
 * (contract 5.2i, 2026-12-13 (b)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-screens-and-logo-picker`.
 *
 * A manager makes the masthead (online) on a customer of the test's own; a viewer, in the same test, looks at what reached it.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheMainContractors } from '../../../screenplay/questions/customers/TheMainContractors';
import { TheCustomerMasthead } from '../../../screenplay/questions/masthead/TheCustomerMasthead';
import { CustomerBuilder, type Customer } from '../../../screenplay/support/data/customers';
import { MastheadBuilder, type Masthead } from '../../../screenplay/support/data/mastheads';
import { AddACustomerOnTheCustomersScreen } from '../../../screenplay/tasks/customers/AddACustomerOnTheCustomersScreen';
import { OpenTheCustomerPage } from '../../../screenplay/tasks/customers/OpenTheCustomerPage';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { MakeAMasthead } from '../../../screenplay/tasks/masthead/MakeAMasthead';
import { OpenTheMainContractors } from '../../../screenplay/tasks/masthead/OpenTheMainContractors';
import { PickTheCustomersFilter } from '../../../screenplay/tasks/masthead/PickTheCustomersFilter';
import { TypeTheDeliveryTo } from '../../../screenplay/tasks/masthead/TypeTheDeliveryTo';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SearchTheBilledTo } from '../../../screenplay/tasks/customers/SearchTheBilledTo';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';

test.describe('Main contractors on the Customers screen, in Billed To, and for a viewer', { tag: ['@e2e', '@needs-identity', '@customers'] }, () => {
  test.slow();

  /** Two customers of the test's own, added from the Customers screen: the first has a masthead made for it, the second has none. */
  const aMainContractorAndAPlainCustomer = async (manager: Parameters<typeof given>[0]): Promise<{ contractor: Customer; plain: Customer; masthead: Masthead }> => {
    const contractor = CustomerBuilder.named('Contractor');
    const plain = CustomerBuilder.named('Plain');
    const masthead = MastheadBuilder.named('Contractor');
    await given(manager).wasAbleTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      AddACustomerOnTheCustomersScreen.with({ name: contractor.name, phone: contractor.phone, address: contractor.address }),
      AddACustomerOnTheCustomersScreen.with({ name: plain.name, phone: plain.phone, address: plain.address }),
      MakeAMasthead.forTheCustomer(contractor.name, masthead),
      OpenTheApp.now(),
      OpenTheCustomers.now(),
    );
    return { contractor, plain, masthead };
  };

  test('Main contractors lists a customer that has a masthead, with its tag, and not one that has none', async ({ manager }) => {
    const { contractor, plain } = await aMainContractorAndAPlainCustomer(manager);
    await when(manager).performs(PickTheCustomersFilter.mainContractors());
    await then(manager).shouldSee(TheMainContractors.listsWithTheTag(contractor.name)).and(TheMainContractors.doesNotList(plain.name));
  });

  test('on All, the Masthead tag is on the customer that has a masthead and on no other', async ({ manager }) => {
    const { contractor, plain } = await aMainContractorAndAPlainCustomer(manager);
    await when(manager).performs(PickTheCustomersFilter.all());
    await then(manager).shouldSee(TheMainContractors.listsWithTheTag(contractor.name)).and(TheMainContractors.listsWithNoTag(plain.name));
  });

  test('the Action Centre entry lists the main contractors', async ({ manager }) => {
    const { contractor, plain } = await aMainContractorAndAPlainCustomer(manager);
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheMainContractors.now());
    await then(manager).shouldSee(TheMainContractors.isOnMainContractors()).and(TheMainContractors.listsWithTheTag(contractor.name)).and(TheMainContractors.doesNotList(plain.name));
  });

  test('the Billed To type-ahead marks a customer that has a masthead', async ({ manager }) => {
    const { contractor } = await aMainContractorAndAPlainCustomer(manager);
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), StartANewOrder.now());
    await when(manager).performs(SearchTheBilledTo.for(contractor.name));
    await then(manager).shouldSee(TheMainContractors.billedToMarks(contractor.name));
  });

  test('the Delivery To type-ahead marks no customer with Masthead', async ({ manager }) => {
    const { contractor } = await aMainContractorAndAPlainCustomer(manager);
    await given(manager).wasAbleTo(OpenTheApp.now(), OpenTheOrdersList.now(), StartANewOrder.now());
    await when(manager).performs(TypeTheDeliveryTo.words(contractor.name));
    await then(manager).shouldSee(TheMainContractors.deliveryToMarksNoOne());
  });

  test('a viewer sees the Masthead tag on the list and in Main contractors', async ({ manager, viewer }) => {
    const { contractor } = await aMainContractorAndAPlainCustomer(manager);
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheMainContractors.now());
    await then(viewer).shouldSee(TheMainContractors.listsWithTheTag(contractor.name));
  });

  test('a viewer sees the Masthead part of a main contractor, read only', async ({ manager, viewer }) => {
    const { contractor, masthead } = await aMainContractorAndAPlainCustomer(manager);
    await given(viewer).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now());
    await when(viewer).performs(OpenTheCustomerPage.of(contractor.name));
    await then(viewer).shouldSee(TheCustomerMasthead.isReadOnly()).and(TheCustomerMasthead.isAttached(masthead.label, masthead.heading));
  });

  test('a viewer sees no Masthead part on a customer that has none', async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now(), OpenTheCustomers.now());
    await when(viewer).performs(OpenTheCustomerPage.of('Beta Foods'));
    await then(viewer).shouldSee(TheCustomerMasthead.isNotThere());
  });
});
