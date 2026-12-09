/**
 * @fileoverview Integration: what needs a look (`review/open`, behind `review-banner`). A manager reads the list, and
 * a fresh run has nothing in it; a viewer and the account admin are refused (contract section 4).
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { ReadWhatNeedsALook } from '../../../screenplay/tasks/server/review/ReadWhatNeedsALook';
import { PEOPLE } from '../../../tests/support/people';

const { admin, anna, ben, vic } = PEOPLE;

test.describe('What needs a look (review/open)', { tag: ['@integration', '@api'] }, () => {
  for (const manager of [anna, ben]) {
    test(`${manager.personId} (manager) reads the list, and a fresh run has nothing that needs a look`, async ({ apiActor }) => {
      const theManager = apiActor(manager);

      await when(theManager).performs(ReadWhatNeedsALook.now());

      await then(theManager).shouldSee(TheAnswer.latest().hasStatus(200), TheAnswer.latest().field('items').isAnEmptyList());
    });
  }

  for (const other of [vic, admin]) {
    test(`${other.personId} (${other.role}) cannot read it`, async ({ apiActor }) => {
      const caller = apiActor(other);

      await when(caller).performs(ReadWhatNeedsALook.now());

      await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
    });
  }
});
