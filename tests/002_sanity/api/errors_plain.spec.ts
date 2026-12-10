/**
 * @fileoverview Sanity: errors are plain. A body that is not JSON is BAD_REQUEST, never a 500; a read on a write
 * route is METHOD_NOT_ALLOWED (contract section 4).
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { TryARoute } from '../../../screenplay/tasks/server/access/TryARoute';
import { PEOPLE } from '../../../tests/support/people';

const ADD_A_PERSON = '/api/admin/users/add';

test.describe('Errors are plain', { tag: ['@sanity', '@api'] }, () => {
  test('a body that is not JSON is BAD_REQUEST, never a 500', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(TryARoute.toWriteUnreadably(ADD_A_PERSON));

    await then(admin).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
  });

  test('a read on a write route is METHOD_NOT_ALLOWED', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(TryARoute.toRead(ADD_A_PERSON));

    await then(admin).shouldSee(TheAnswer.latest().isError('METHOD_NOT_ALLOWED'));
  });
});
