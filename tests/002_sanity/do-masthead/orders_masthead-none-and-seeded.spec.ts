/**
 * @fileoverview Sanity: the Masthead choice on a new order. While the computer holds no masthead none of its parts is drawn
 * (the small world), and in the seven-year world the three seeded mastheads are on the order without anyone making them
 * (contract 5.2j and the seed section in 3, 2026-12-13 (c)).
 * @category Sanity Tests
 *
 * Paired with the application change on the branch `feat/main-contractor-profiles-do-sheet-and-uat-seed`.
 *
 * The small world (`e2e`) has no masthead until a test makes one, and the tests that make one are in the later `004_e2e` folder,
 * so the "none is drawn" tests here run first and see none; they are skipped in the seven-year world. The tests of the seeded
 * mastheads run only there (`npm run e2e:serve:uat`) and are skipped in the small world. Names are read from the seed summary.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheOrderMasthead } from '../../../screenplay/questions/order-masthead/TheOrderMasthead';
import { PickACustomer } from '../../../screenplay/tasks/customers/PickACustomer';
import { OpenTheApp } from '../../../screenplay/tasks/navigation/OpenTheApp';
import { StartAnOrderForTheCustomer } from '../../../screenplay/tasks/order-masthead/StartAnOrderForTheCustomer';
import { StartAnOrderOnAPhoneForTheCustomer } from '../../../screenplay/tasks/order-masthead/StartAnOrderOnAPhoneForTheCustomer';
import { seedWorld } from '../../support/env';
import { customerOfMasthead, seededMastheadNamed } from '../../support/seed';

test.describe('The Masthead choice on a new order, with none and with the seeded ones', { tag: ['@sanity', '@needs-identity', '@orders'] }, () => {
  // The seven-year world is busy (about 1,400 orders on the computer), and a test there opens the app and a new order more than once.
  test.slow();

  test('while the computer holds no masthead, the new order has no Masthead choice or note', async ({ manager }) => {
    test.skip(seedWorld() === 'uat', 'The seven-year world starts with three mastheads.');
    await when(manager).performs(StartAnOrderForTheCustomer.named('Acme Trading'));
    await then(manager).shouldSee(TheOrderMasthead.isNotDrawn());
  });

  test('while the computer holds no masthead, the phone form has no Masthead line', async ({ manager }) => {
    test.skip(seedWorld() === 'uat', 'The seven-year world starts with three mastheads.');
    await when(manager).performs(StartAnOrderOnAPhoneForTheCustomer.named('Acme Trading'));
    await then(manager).shouldSee(TheOrderMasthead.isNotDrawn());
  });

  for (const label of ['Evergreen Florist', 'Rose Valley Nursery', 'Maple Events group']) {
    test(`a customer of the seeded masthead ${label} has it on the paper of a new order`, async ({ manager }) => {
      test.skip(seedWorld() !== 'uat', 'Only the seven-year world seeds mastheads; the small world has none.');
      const masthead = seededMastheadNamed(label);
      await when(manager).performs(StartAnOrderForTheCustomer.named(customerOfMasthead(masthead, 0)));
      await then(manager).shouldSee(TheOrderMasthead.choiceShows(masthead.label), TheOrderMasthead.headIs(masthead.heading));
    });
  }

  test('the seeded masthead shared by two customers is on the paper for both', async ({ manager }) => {
    test.skip(seedWorld() !== 'uat', 'Only the seven-year world seeds mastheads; the small world has none.');
    const shared = seededMastheadNamed('Maple Events group');
    await given(manager).wasAbleTo(OpenTheApp.now(), StartAnOrderForTheCustomer.named(customerOfMasthead(shared, 0)));
    await when(manager).performs(PickACustomer.named(customerOfMasthead(shared, 1)));
    await then(manager).shouldSee(TheOrderMasthead.choiceShows(shared.label), TheOrderMasthead.headIs(shared.heading));
  });
});
