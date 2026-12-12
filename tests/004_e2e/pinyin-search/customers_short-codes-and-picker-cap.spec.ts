/**
 * @fileoverview End to end: a new customer's short code is made from the Latin words of its name first and from the Pinyin
 * initials of a Chinese-only name otherwise, and the Billed To type-ahead holds at most four customers with Add New
 * Customer still its last row (contract 5.2g, 2026-12-12 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/pinyin-search-and-short-codes`.
 *
 * Each test makes its customers through orders. A short code gets a number when another customer of the run already has it, so
 * the two names here (大华餐厅, and the same Chinese words with a Latin name after them) are used by no other test, and the
 * order in which the tests run does not matter: their codes (DHCT, TWR) differ.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheBilledTo } from '../../../screenplay/questions/customers/TheBilledTo';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { SearchTheBilledTo } from '../../../screenplay/tasks/customers/SearchTheBilledTo';
import { SearchTheCustomers } from '../../../screenplay/tasks/customers/SearchTheCustomers';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';

test.describe('New customers: short codes and the four-row type-ahead', { tag: ['@e2e', '@needs-identity', '@customers', '@orders'] }, () => {
  // Every test makes one customer, or five, through orders first.
  test.slow();

  test('a customer with a Chinese-only name gets a short code from its Pinyin initials', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华餐厅');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for(customer.name));
    await then(manager).shouldSee(TheCustomers.showsTheCodeOf(customer.name, 'DHCT'));
  });

  test('a customer with a Chinese and a Latin name gets a short code from the Latin words first', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华餐厅 Tai Wah Restaurant');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for('Tai Wah Restaurant'));
    await then(manager).shouldSee(TheCustomers.showsTheCodeOf(customer.name, 'TWR'));
  });

  test('the Billed To type-ahead holds four customers when five match, and ends with Add New Customer', async ({ manager }) => {
    // Five orders make five customers, so this test needs more time than the others.
    test.setTimeout(180_000);
    await given(manager)
      .wasAbleTo(MakeACustomer.named(CustomerBuilder.named('Cap')))
      .and(MakeACustomer.named(CustomerBuilder.named('Cap')))
      .and(MakeACustomer.named(CustomerBuilder.named('Cap')))
      .and(MakeACustomer.named(CustomerBuilder.named('Cap')))
      .and(MakeACustomer.named(CustomerBuilder.named('Cap')))
      .and(OpenTheOrdersList.now())
      .and(StartANewOrder.now());
    await when(manager).performs(SearchTheBilledTo.for('E2E Cap'));
    await then(manager).shouldSee(TheBilledTo.offersAddNewCustomerLast(4));
  });
});
