/**
 * @fileoverview Sanity: sign-in is refused plainly, with the deliberately vague answer (contract section 4: a test
 * must not expect the server to say whether it was the credential or the device).
 * @category Sanity Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { PullTheChanges } from '../../../screenplay/tasks/server/sync/PullTheChanges';
import { PEOPLE } from '../../../tests/support/people';

test.describe('Sign-in is refused plainly', { tag: ['@sanity', '@api'] }, () => {
  test('no Authorization header', async ({ apiActor }) => {
    const stranger = apiActor(null);

    await when(stranger).performs(PullTheChanges.firstPage().onDevice(PEOPLE.anna.deviceId));

    await then(stranger).shouldSee(TheAnswer.latest().isTurnedAway());
  });

  test('an Authorization value nobody was given', async ({ apiActor }) => {
    const stranger = apiActor(null);

    await when(stranger).performs(PullTheChanges.firstPage().onDevice(PEOPLE.anna.deviceId).withAuthorization('e2e-not-a-real-credential'));

    await then(stranger).shouldSee(TheAnswer.latest().isTurnedAway());
  });

  test("one person's header from another person's device, on a well-formed request", async ({ apiActor }) => {
    // Ben's device is e2e-dev-2; Anna's header belongs to e2e-dev-1. The request must be well formed:
    // a malformed one answers BAD_REQUEST first (section 4, "The order of the checks").
    const anna = apiActor(PEOPLE.anna);

    await when(anna).performs(PullTheChanges.firstPage().onDevice(PEOPLE.ben.deviceId));

    await then(anna).shouldSee(TheAnswer.latest().isTurnedAway());
  });
});
