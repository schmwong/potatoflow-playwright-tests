/**
 * @fileoverview Sanity: who may call the people routes. Only the account admin may; a manager and a viewer are
 * refused, and the admin sees the seeded people without any secret (contract section 4).
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { ThePeople } from '../../../screenplay/questions/server/ThePeople';
import { AddAPerson } from '../../../screenplay/tasks/server/people/AddAPerson';
import { ListThePeople } from '../../../screenplay/tasks/server/people/ListThePeople';
import { ReadTheSeedSummary } from '../../../screenplay/tasks/server/seed/ReadTheSeedSummary';
import { PEOPLE } from '../../../tests/support/people';

test.describe('People routes: who may call them', { tag: ['@sanity', '@api', '@rbac'] }, () => {
  for (const who of [PEOPLE.anna, PEOPLE.vic]) {
    test(`${who.personId} (${who.role}) cannot list people`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(ListThePeople.now());

      await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
    });

    test(`${who.personId} (${who.role}) cannot add a person`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(AddAPerson.named('E2E Not Allowed').withRole('viewer'));

      await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
    });
  }

  test('the account admin lists the seeded people as { people }, with userId and no token, key or hash', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await given(admin).wasAbleTo(ReadTheSeedSummary.now());
    await when(admin).performs(ListThePeople.now());

    await then(admin).shouldSee(TheAnswer.latest().hasStatus(200)).and(ThePeople.listedAreTheSeededOnes());
  });
});
