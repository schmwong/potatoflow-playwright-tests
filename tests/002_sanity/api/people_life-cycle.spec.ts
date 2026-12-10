/**
 * @fileoverview Sanity: one person through their life. The account admin adds a person, finds them in the list,
 * renames them, changes their role, switches them off and on again. One test with a step per change, because each
 * step needs the `userId` the server made in the first.
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { ThePeople, ThePerson } from '../../../screenplay/questions/server/ThePeople';
import { DisplayName } from '../../../screenplay/support/data/requests';
import { AddAPerson } from '../../../screenplay/tasks/server/people/AddAPerson';
import { ChangeAPerson } from '../../../screenplay/tasks/server/people/ChangeAPerson';
import { ListThePeople } from '../../../screenplay/tasks/server/people/ListThePeople';
import { PEOPLE } from '../../../tests/support/people';

test.describe('People routes: one person through their life', { tag: ['@sanity', '@api'] }, () => {
  test('add, list, rename, change role, switch off and on', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);
    const name = DisplayName.unique('Tester');
    const renamed = DisplayName.unique('Renamed');

    await test.step('add: a manager or viewer, with a userId the server makes', async () => {
      await when(admin).performs(AddAPerson.named(name).withRole('viewer'));

      await then(admin)
        .shouldSee(TheAnswer.latest().isOk(), ThePerson.inTheAnswer().hasTheUsualShape())
        .and(
          TheAnswer.latest().field('person.displayName').isEqualTo(name),
          TheAnswer.latest().field('person.role').isEqualTo('viewer'),
          TheAnswer.latest().field('person.active').isEqualTo(true),
        );
    });

    await test.step('the new person is in the list, by userId', async () => {
      await when(admin).performs(ListThePeople.now());

      await then(admin).shouldSee(ThePeople.includeTheOneWhoWasAdded());
    });

    await test.step('rename', async () => {
      await when(admin).performs(ChangeAPerson.whoWasAdded().renamedTo(renamed));

      await then(admin)
        .shouldSee(TheAnswer.latest().isOk(), ThePerson.inTheAnswer().hasTheUsualShape(), ThePerson.inTheAnswer().isTheOneWhoWasAdded())
        .and(TheAnswer.latest().field('person.displayName').isEqualTo(renamed));
    });

    await test.step('change role to manager', async () => {
      await when(admin).performs(ChangeAPerson.whoWasAdded().givenTheRole('manager'));

      await then(admin)
        .shouldSee(TheAnswer.latest().isOk(), ThePerson.inTheAnswer().hasTheUsualShape(), ThePerson.inTheAnswer().isTheOneWhoWasAdded())
        .and(TheAnswer.latest().field('person.role').isEqualTo('manager'));
    });

    await test.step('switch off', async () => {
      await when(admin).performs(ChangeAPerson.whoWasAdded().switchedOff());

      await then(admin)
        .shouldSee(TheAnswer.latest().isOk(), ThePerson.inTheAnswer().hasTheUsualShape(), ThePerson.inTheAnswer().isTheOneWhoWasAdded())
        .and(TheAnswer.latest().field('person.active').isEqualTo(false));
    });

    await test.step('switch on again', async () => {
      await when(admin).performs(ChangeAPerson.whoWasAdded().switchedOn());

      await then(admin)
        .shouldSee(TheAnswer.latest().isOk(), ThePerson.inTheAnswer().isTheOneWhoWasAdded())
        .and(TheAnswer.latest().field('person.active').isEqualTo(true));
    });
  });
});
