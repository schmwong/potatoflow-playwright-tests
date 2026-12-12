/**
 * @fileoverview End to end: a customer with a Chinese name is found by typing its Pinyin in Latin letters, whole (`dahua`) or
 * as initials (`dh`): in the Billed To type-ahead, the Customers list, the order list and the invoice list (contract 5.2g,
 * 2026-12-12 (a)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/pinyin-search-and-short-codes`.
 *
 * Every test makes a customer of its own with a Chinese name no other test uses, through an order, and looks for that one
 * row: other customers whose Pinyin also begins `dahua` may be in the list, so a count of all rows is never asserted.
 * The names all begin 大华 (Da Hua) and end in different words, so none is a like name of another.
 *
 * The Billed To type-ahead holds at most four customers, and a Latin name that merely contains the two letters (a test customer's
 * made-up code can) is ranked before a customer found only by its Pinyin. So the type-ahead tests type the whole Pinyin of this
 * customer's name (`dahuachalou`) and its full initials (`dhfd`), which no other customer has. The lists (Customers, orders,
 * invoices) have no such cap and are searched with `dahua` and `dh`.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheBilledTo } from '../../../screenplay/questions/customers/TheBilledTo';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { TheInvoices } from '../../../screenplay/questions/invoices/TheInvoices';
import { TheOrderList } from '../../../screenplay/questions/orders/TheOrderList';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { SearchTheBilledTo } from '../../../screenplay/tasks/customers/SearchTheBilledTo';
import { SearchTheCustomers } from '../../../screenplay/tasks/customers/SearchTheCustomers';
import { SearchTheInvoices } from '../../../screenplay/tasks/invoices/SearchTheInvoices';
import { OpenTheInvoicesList } from '../../../screenplay/tasks/navigation/OpenTheInvoicesList';
import { OpenTheOrdersList } from '../../../screenplay/tasks/navigation/OpenTheOrdersList';
import { SearchTheOrders } from '../../../screenplay/tasks/orders/SearchTheOrders';
import { StartANewOrder } from '../../../screenplay/tasks/orders/StartANewOrder';

test.describe('A customer with a Chinese name is found by its Pinyin', { tag: ['@e2e', '@needs-identity', '@customers', '@orders', '@invoices'] }, () => {
  // Every test makes a customer through an order first.
  test.slow();

  test('the Billed To type-ahead lists the customer for its whole Pinyin', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华茶楼');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheOrdersList.now()).and(StartANewOrder.now());
    await when(manager).performs(SearchTheBilledTo.for('dahuachalou'));
    await then(manager).shouldSee(TheBilledTo.listsTheCustomer(customer.name));
  });

  test('the Billed To type-ahead lists the customer for its Pinyin initials', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华饭店');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheOrdersList.now()).and(StartANewOrder.now());
    await when(manager).performs(SearchTheBilledTo.for('dhfd'));
    await then(manager).shouldSee(TheBilledTo.listsTheCustomer(customer.name));
  });

  test('the Customers list lists the customer for the whole Pinyin, dahua', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华酒家');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for('dahua'));
    await then(manager).shouldSee(TheCustomers.listsTheCustomer(customer.name));
  });

  test('the Customers list lists the customer for the Pinyin initials, dh', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华小馆');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheCustomers.now());
    await when(manager).performs(SearchTheCustomers.for('dh'));
    await then(manager).shouldSee(TheCustomers.listsTheCustomer(customer.name));
  });

  test('the order list lists an order of the customer for the whole Pinyin, dahua', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华食阁');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheOrdersList.now());
    await when(manager).performs(SearchTheOrders.for('dahua'));
    await then(manager).shouldSee(TheOrderList.listsAnOrderOf(customer));
  });

  test('the invoice list lists an invoice of the customer for the Pinyin initials, dh', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华面家');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheInvoicesList.now());
    await when(manager).performs(SearchTheInvoices.for('dh'));
    await then(manager).shouldSee(TheInvoices.listsAnInvoiceOf(customer));
  });
});
