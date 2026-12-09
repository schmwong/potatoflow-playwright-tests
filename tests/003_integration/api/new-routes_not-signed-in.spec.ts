/**
 * @fileoverview Integration: the new routes turn away anyone who is not signed in as themselves, with the
 * deliberately vague UNAUTHENTICATED or DEVICE_UNKNOWN (contract section 4).
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { NEW_ROUTES } from '../../../screenplay/support/data/requests';
import { TryARoute } from '../../../screenplay/tasks/server/access/TryARoute';
import { PEOPLE, type Person } from '../../../tests/support/people';

const { admin, anna, ben } = PEOPLE;

/** A device that is not this person's own. */
const anotherDeviceThan = (who: Person): string => (ben.deviceId === who.deviceId ? anna.deviceId : ben.deviceId);

const reads: [string, Person][] = [
  ...NEW_ROUTES.adminReads.map((route): [string, Person] => [route, admin]),
  ...NEW_ROUTES.managerReads.map((route): [string, Person] => [route, anna]),
];
const writes: [string, Record<string, unknown>, Person][] = [
  ...NEW_ROUTES.adminWrites.map(([route, body]): [string, Record<string, unknown>, Person] => [route, body, admin]),
  ...NEW_ROUTES.managerWrites.map(([route, body]): [string, Record<string, unknown>, Person] => [route, body, anna]),
];

test.describe('The new routes turn away anyone who is not signed in as themselves', { tag: ['@integration', '@api', '@rbac'] }, () => {
  for (const [route, who] of reads) {
    test(`GET ${route}: no Authorization header`, async ({ apiActor }) => {
      const stranger = apiActor(null);

      await when(stranger).performs(TryARoute.toRead(route).fromDevice(who.deviceId));

      await then(stranger).shouldSee(TheAnswer.latest().isTurnedAway());
    });

    test(`GET ${route}: another person’s device`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(TryARoute.toRead(route).fromDevice(anotherDeviceThan(who)));

      await then(caller).shouldSee(TheAnswer.latest().isTurnedAway());
    });
  }

  for (const [route, body, who] of writes) {
    test(`POST ${route}: no Authorization header`, async ({ apiActor }) => {
      const stranger = apiActor(null);

      await when(stranger).performs(TryARoute.toWrite(route, body).fromDevice(who.deviceId));

      await then(stranger).shouldSee(TheAnswer.latest().isTurnedAway());
    });

    test(`POST ${route}: another person’s device`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(TryARoute.toWrite(route, body).fromDevice(anotherDeviceThan(who)));

      await then(caller).shouldSee(TheAnswer.latest().isTurnedAway());
    });
  }
});
