/**
 * @fileoverview Sanity: the `sync/pull` query is required and checked in a fixed order (contract section 4: sign-in,
 * then role, then the shape of the request, then the device).
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { PullTheChanges } from '../../../screenplay/tasks/server/sync/PullTheChanges';
import { PEOPLE } from '../../../tests/support/people';

const badQueries: [string, Record<string, string | number>][] = [
  ['without after (only limit is not a valid first request)', { limit: 500 }],
  ['without limit', { after: 0 }],
  ['without either', {}],
  ['limit=0', { after: 0, limit: 0 }],
  ['a negative limit', { after: 0, limit: -1 }],
  ['a negative after', { after: -1, limit: 500 }],
  ['a non-numeric after', { after: 'abc', limit: 500 }],
  ['a non-numeric limit', { after: 0, limit: 'abc' }],
];

test.describe('sync/pull: the query is required', { tag: ['@sanity', '@api'] }, () => {
  test('after=0 reads from the start', async ({ apiActor }) => {
    const anna = apiActor(PEOPLE.anna);

    await when(anna).performs(PullTheChanges.withQuery({ after: 0, limit: 500 }));

    await then(anna).shouldSee(TheAnswer.latest().hasStatus(200));
  });

  for (const [label, query] of badQueries) {
    test(`${label} is BAD_REQUEST`, async ({ apiActor }) => {
      const anna = apiActor(PEOPLE.anna);

      await when(anna).performs(PullTheChanges.withQuery(query));

      await then(anna).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
    });
  }

  test('a viewer gets the same BAD_REQUEST for a missing after', async ({ apiActor }) => {
    const vic = apiActor(PEOPLE.vic);

    await when(vic).performs(PullTheChanges.withQuery({ limit: 500 }));

    await then(vic).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
  });

  test('the order of the checks: role first, so an admin is NOT_ALLOWED even with a malformed query', async ({ apiActor }) => {
    const admin = apiActor(PEOPLE.admin);

    await when(admin).performs(PullTheChanges.withQuery({}));

    await then(admin).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
  });

  test('the order of the checks: shape before device, so a foreign device with a malformed query is BAD_REQUEST', async ({ apiActor }) => {
    const anna = apiActor(PEOPLE.anna);

    await when(anna).performs(PullTheChanges.withQuery({ limit: 500 }).onDevice(PEOPLE.ben.deviceId));

    await then(anna).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
  });
});
