/**
 * @fileoverview End to end: the Customers list is A to Z or Z to A, a Chinese name is filed under the first letter of its Pinyin,
 * a press on a letter of the A to Z rail starts the list at that letter, and Back to start returns to the top (contract 5.2h,
 * 2026-12-12 (b)).
 * @category E2E Tests
 *
 * Paired with the application change on the branch `feat/customers-directory-and-new-customer-dialog`.
 *
 * The four seed customers (Acme Trading, Beta Foods, Chen Hawker Stall, Lian Shan Temple) are in four different letters, so their
 * order is the order of the list, whatever other customers the run has made. The Chinese names are used by no other test: 大华茶餐室
 * is filed under D, between Chen and Lian; 魏氏茶楼 under W, a letter no other customer has. A letter is pressed through the rail's
 * keyboard buttons, which the contract lists (`rail-entry`).
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheCustomers } from '../../../screenplay/questions/customers/TheCustomers';
import { CustomerBuilder } from '../../../screenplay/support/data/customers';
import { GoBackToTheStartOfTheCustomers } from '../../../screenplay/tasks/customers/GoBackToTheStartOfTheCustomers';
import { MakeACustomer } from '../../../screenplay/tasks/customers/MakeACustomer';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { PressALetterOnTheCustomerRail } from '../../../screenplay/tasks/customers/PressALetterOnTheCustomerRail';
import { SortTheCustomers } from '../../../screenplay/tasks/customers/SortTheCustomers';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

const ACME = 'Acme Trading';
const BETA = 'Beta Foods';
const CHEN = 'Chen Hawker Stall';
const LIAN = 'Lian Shan Temple';

test.describe('Customers A to Z, Z to A and the letter rail', { tag: ['@e2e', '@needs-identity', '@customers'] }, () => {
  // Two tests make a customer through an order first.
  test.slow();

  test('A → Z lists the customers from A to Z', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(SortTheCustomers.aToZ());
    await then(manager).shouldSee(TheCustomers.isSortedAToZ()).and(TheCustomers.areListedInThisOrder([ACME, BETA, CHEN, LIAN]));
  });

  test('Z → A lists the customers from Z to A', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(SortTheCustomers.zToA());
    await then(manager).shouldSee(TheCustomers.areListedInThisOrder([LIAN, CHEN, BETA, ACME]));
  });

  test('a Chinese name is filed under the first letter of its Pinyin, between the Latin names', async ({ manager }) => {
    const customer = CustomerBuilder.called('大华茶餐室');
    await given(manager).wasAbleTo(MakeACustomer.named(customer));
    await when(manager).performs(OpenTheCustomers.now());
    await then(manager).shouldSee(TheCustomers.areListedInThisOrder([CHEN, customer.name, LIAN]));
  });

  test('a press on a letter of the rail starts the list at that letter, and a Chinese name is under its Pinyin letter', async ({ manager }) => {
    const customer = CustomerBuilder.called('魏氏茶楼');
    await given(manager).wasAbleTo(MakeACustomer.named(customer)).and(OpenTheCustomers.now());
    await when(manager).performs(PressALetterOnTheCustomerRail.for('W'));
    await then(manager).shouldSee(TheCustomers.startsAtTheLetter('W')).and(TheCustomers.listsTheCustomer(customer.name));
  });

  test('with Z → A a press on a letter starts the list at that letter and goes down from it', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now());
    await when(manager).performs(SortTheCustomers.zToA(), PressALetterOnTheCustomerRail.for('L'));
    await then(manager).shouldSee(TheCustomers.startsAtTheLetter('L')).and(TheCustomers.areListedInThisOrder([LIAN, CHEN]));
  });

  test('Back to start returns to the top of the list', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheCustomers.now()).and(PressALetterOnTheCustomerRail.for('L'));
    await when(manager).performs(GoBackToTheStartOfTheCustomers.now());
    await then(manager).shouldSee(TheCustomers.isBackAtTheStart('A'));
  });
});
