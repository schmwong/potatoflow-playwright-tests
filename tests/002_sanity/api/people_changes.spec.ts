/**
 * @fileoverview Sanity: changing people. A repeated request acts once, a reused request number with other content is
 * refused, and a request the server cannot accept is refused with the documented code (contract section 4).
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { ThePeople, ThePerson } from '../../../screenplay/questions/server/ThePeople';
import { DisplayName, RequestNumber } from '../../../screenplay/support/data/requests';
import { MEMORY } from '../../../screenplay/support/memory';
import { AddAPerson } from '../../../screenplay/tasks/server/people/AddAPerson';
import { ChangeAPerson } from '../../../screenplay/tasks/server/people/ChangeAPerson';
import { ListThePeople } from '../../../screenplay/tasks/server/people/ListThePeople';
import { PEOPLE } from '../../../tests/support/people';

const invalidNames: [string, string][] = [
  ['an empty name', ''],
  ['a name over 80 characters', 'N'.repeat(81)],
  ['a name with a control character', 'Bad\u0007Name'],
];

test.describe('People routes: changing people', { tag: ['@sanity', '@api'] }, () => {
  test('the same requestId and content acts once and gives the same answer', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);
    const once = DisplayName.unique('Once');
    const requestNumber = RequestNumber.fresh();

    await given(admin).wasAbleTo(AddAPerson.named(once).withRequestNumber(requestNumber).rememberingTheAnswerAs(MEMORY.theFirstAnswer));

    await test.step('the repeat gives the same answer', async () => {
      await when(admin).performs(AddAPerson.named(once).withRequestNumber(requestNumber));

      await then(admin).shouldSee(
        TheAnswer.remembered(MEMORY.theFirstAnswer).hasStatus(200),
        TheAnswer.latest().hasStatus(200),
        ThePerson.inTheAnswer(MEMORY.theFirstAnswer).hasTheUsualShape(),
        TheAnswer.latest().field('person.userId').isTheSameAsInTheAnswer(MEMORY.theFirstAnswer),
      );
    });

    await test.step('and the name is listed once', async () => {
      await when(admin).performs(ListThePeople.now());

      await then(admin).shouldSee(ThePeople.listTheNameOnce(once));
    });
  });

  test('the same requestId with different content is refused', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);
    const requestNumber = RequestNumber.fresh();

    await given(admin).wasAbleTo(AddAPerson.named(DisplayName.unique('First')).withRequestNumber(requestNumber));
    await when(admin).performs(AddAPerson.named(DisplayName.unique('Second')).withRequestNumber(requestNumber));

    await then(admin).shouldSee(TheAnswer.latest().isError('REQUEST_ID_REUSED'));
  });

  test('rename someone who does not exist', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(ChangeAPerson.withId('e2e-no-such-person').renamedTo('Nobody'));

    await then(admin).shouldSee(TheAnswer.latest().isError('NOT_FOUND'));
  });

  for (const [label, displayName] of invalidNames) {
    test(`add with ${label} is INVALID`, async ({ apiActor }) => {
      const admin = apiActor(PEOPLE.admin);

      await when(admin).performs(AddAPerson.named(displayName).withRole('viewer'));

      await then(admin).shouldSee(TheAnswer.latest().isRefusal('INVALID'));
    });
  }

  test('add with an unknown role is INVALID', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(AddAPerson.named(DisplayName.unique('Role')).withRole('superuser'));

    await then(admin).shouldSee(TheAnswer.latest().isRefusal('INVALID'));
  });

  test('nobody can switch themself off, and the last admin is never switched off', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(ChangeAPerson.theSeededAdmin().switchedOff());

    await then(admin).shouldSee(TheAnswer.latest().isNotDoneBecause([403, 409], ['NOT_ALLOWED', 'LAST_ADMIN']));
  });
});
