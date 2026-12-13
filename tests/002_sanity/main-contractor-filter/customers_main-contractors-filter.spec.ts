/**
 * @fileoverview Sanity: the Main contractors filter on the Customers screen and the Action Centre entry "Main contractor profiles":
 * who has them, where they lead, and the sentence when no customer has a masthead yet (contract 5.2i, 2026-12-13 (b)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-screens-and-logo-picker`.
 *
 * The small world (`e2e`) has no masthead until a test makes one, and the tests that make one are in the later `004_e2e`
 * folder, so the empty-state test here sees none. The seven-year world (`uat`, since 2026-12-13 (c)) starts with three made-up
 * mastheads, so there that test is skipped and the list of seeded main contractors is read instead.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheMainContractors } from '../../../screenplay/questions/customers/TheMainContractors';
import { seedWorld } from '../../support/env';
import { seededMastheads } from '../../support/seed';
import { OpenTheCustomers } from '../../../screenplay/tasks/customers/OpenTheCustomers';
import { OpenTheMainContractors } from '../../../screenplay/tasks/masthead/OpenTheMainContractors';
import { PickTheCustomersFilter } from '../../../screenplay/tasks/masthead/PickTheCustomersFilter';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';

test.describe('The Main contractors filter and its Action Centre entry', { tag: ['@sanity', '@needs-identity', '@customers'] }, () => {
  test('a manager is offered Main contractor profiles on the first screen', async ({ manager }) => {
    await when(manager).performs(OpenTheApp.now());
    await then(manager).shouldSee(TheMainContractors.firstScreenOffersMainContractors());
  });

  test('a viewer is offered Main contractor profiles on the first screen', async ({ viewer }) => {
    await when(viewer).performs(OpenTheApp.now());
    await then(viewer).shouldSee(TheMainContractors.firstScreenOffersMainContractors());
  });

  test('an account admin is not offered it', async ({ admin }) => {
    await when(admin).performs(OpenTheApp.now());
    await then(admin).shouldSee(TheMainContractors.firstScreenOffersNoMainContractors());
  });

  test('the Customers screen offers All and Main contractors, with All chosen at first', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheCustomers.now());
    await then(manager).shouldSee(TheMainContractors.filterOffersAllAndMainContractors());
  });

  test('the Action Centre entry opens the Customers screen on Main contractors for a manager', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheMainContractors.now());
    await then(manager).shouldSee(TheMainContractors.isOnMainContractors());
  });

  test('the Action Centre entry opens the Customers screen on Main contractors for a viewer', async ({ viewer }) => {
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheMainContractors.now());
    await then(viewer).shouldSee(TheMainContractors.isOnMainContractors());
  });

  test('with no masthead made yet, Main contractors says no customer has one', async ({ viewer }) => {
    test.skip(seedWorld() === 'uat', 'The seven-year world starts with three mastheads, so some customer has one.');
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheMainContractors.now());
    await then(viewer).shouldSee(TheMainContractors.saysNoCustomerHasAMasthead());
  });

  test('in the seven-year world, Main contractors lists the customers of the seeded mastheads, each with its tag', async ({ manager }) => {
    test.skip(seedWorld() !== 'uat', 'Only the seven-year world seeds mastheads; the small world has none.');
    const customers = seededMastheads().flatMap((masthead) => masthead.customers);
    await given(manager).wasAbleTo(OpenTheApp.now());
    await when(manager).performs(OpenTheMainContractors.now());
    await then(manager).shouldSee(TheMainContractors.isOnMainContractors(), ...customers.map((customer) => TheMainContractors.listsWithTheTag(customer.name)));
  });

  test('pressing All brings the whole list back', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheMainContractors.now());
    await when(manager).performs(PickTheCustomersFilter.all());
    await then(manager).shouldSee(TheMainContractors.isBackOnAll()).and(TheMainContractors.listsTheSeedCustomersAgain());
  });
});
