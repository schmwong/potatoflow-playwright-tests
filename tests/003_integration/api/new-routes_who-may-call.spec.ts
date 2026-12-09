/**
 * @fileoverview Integration: who may call the routes the new screens use, and how everyone else is refused (contract
 * section 4, "Who may call"). The order of the checks is sign-in, then role, then the shape of the request, then the
 * device. Every route is called with a well-formed body, so a refusal can only be about the caller.
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { NEW_ROUTES } from '../../../screenplay/support/data/requests';
import { TryARoute } from '../../../screenplay/tasks/server/access/TryARoute';
import { PEOPLE } from '../../../tests/support/people';

const { admin, anna, vic } = PEOPLE;

test.describe('Who may call the new routes', { tag: ['@integration', '@api', '@rbac'] }, () => {
  for (const who of [anna, vic]) {
    for (const route of NEW_ROUTES.adminReads) {
      test(`${who.personId} (${who.role}) cannot read ${route}`, async ({ apiActor }) => {
        const caller = apiActor(who);

        await when(caller).performs(TryARoute.toRead(route));

        await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
      });
    }
    for (const [route, body] of NEW_ROUTES.adminWrites) {
      test(`${who.personId} (${who.role}) cannot call ${route}`, async ({ apiActor }) => {
        const caller = apiActor(who);

        await when(caller).performs(TryARoute.toWrite(route, body));

        await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
      });
    }
  }

  for (const who of [vic, admin]) {
    for (const route of NEW_ROUTES.managerReads) {
      test(`${who.personId} (${who.role}) cannot read ${route}`, async ({ apiActor }) => {
        const caller = apiActor(who);

        await when(caller).performs(TryARoute.toRead(route));

        await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
      });
    }
    for (const [route, body] of NEW_ROUTES.managerWrites) {
      test(`${who.personId} (${who.role}) cannot call ${route}`, async ({ apiActor }) => {
        const caller = apiActor(who);

        await when(caller).performs(TryARoute.toWrite(route, body));

        await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
      });
    }
  }
});
