/**
 * @fileoverview Integration: the new routes refuse what they cannot read, plainly: a body that is not JSON is
 * BAD_REQUEST (never a 500), and the wrong method is METHOD_NOT_ALLOWED (contract section 4).
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { NEW_ROUTES } from '../../../screenplay/support/data/requests';
import { TryARoute } from '../../../screenplay/tasks/server/access/TryARoute';
import { PEOPLE, type Person } from '../../../tests/support/people';

const { admin, anna } = PEOPLE;

const writeRoutes: [string, Person][] = [
  ...NEW_ROUTES.adminWrites.map(([route]): [string, Person] => [route, admin]),
  ...NEW_ROUTES.managerWrites.map(([route]): [string, Person] => [route, anna]),
];
const readRoutes: [string, Person][] = [
  ...NEW_ROUTES.adminReads.map((route): [string, Person] => [route, admin]),
  ...NEW_ROUTES.managerReads.map((route): [string, Person] => [route, anna]),
];

test.describe('The new routes refuse what they cannot read, plainly', { tag: ['@integration', '@api', '@rbac'] }, () => {
  for (const [route, who] of writeRoutes) {
    test(`POST ${route}: a body that is not JSON is BAD_REQUEST, never a 500`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(TryARoute.toWriteUnreadably(route));

      await then(caller).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
    });

    test(`GET ${route}: a read on a write route is METHOD_NOT_ALLOWED`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(TryARoute.toRead(route));

      await then(caller).shouldSee(TheAnswer.latest().isError('METHOD_NOT_ALLOWED'));
    });
  }

  for (const [route, who] of readRoutes) {
    test(`POST ${route}: a write on a read route is METHOD_NOT_ALLOWED`, async ({ apiActor }) => {
      const caller = apiActor(who);

      await when(caller).performs(TryARoute.toWrite(route));

      await then(caller).shouldSee(TheAnswer.latest().isError('METHOD_NOT_ALLOWED'));
    });
  }
});
