/**
 * @fileoverview Sanity: the Main contractors filter on the Customers screen and the Action Centre entry "Main contractor profiles":
 * who has them, where they lead, and the sentence when no customer has a masthead yet (contract 5.2i, 2026-12-13 (b)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-screens-and-logo-picker`.
 *
 * The run has no masthead until a test makes one (the contract seeds none yet), and the tests that make one are in the later
 * `004_e2e` folder, so the empty-state test here sees none. When mastheads are seeded, that test is to be changed.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheMainContractors } from '../../../screenplay/questions/customers/TheMainContractors';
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
    await given(viewer).wasAbleTo(OpenTheApp.now());
    await when(viewer).performs(OpenTheMainContractors.now());
    await then(viewer).shouldSee(TheMainContractors.saysNoCustomerHasAMasthead());
  });

  test('pressing All brings the whole list back', async ({ manager }) => {
    await given(manager).wasAbleTo(OpenTheApp.now()).and(OpenTheMainContractors.now());
    await when(manager).performs(PickTheCustomersFilter.all());
    await then(manager).shouldSee(TheMainContractors.isBackOnAll()).and(TheMainContractors.listsTheSeedCustomersAgain());
  });
});
