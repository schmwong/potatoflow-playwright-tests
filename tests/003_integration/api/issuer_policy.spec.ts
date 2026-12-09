/**
 * @fileoverview Integration: "Require online for invoice issue" and the claim window (1 to 1440 minutes), set by the
 * account admin (contract section 4). Each test notes the policy first and puts it back afterwards, so a failed test
 * cannot leave a setting changed for the next file.
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { TheInvoicePolicy } from '../../../screenplay/questions/server/TheInvoicePolicy';
import { TheIssuer } from '../../../screenplay/questions/server/TheIssuer';
import { RequestNumber } from '../../../screenplay/support/data/requests';
import { NoteTheInvoicePolicy } from '../../../screenplay/tasks/server/issuer/NoteTheInvoicePolicy';
import { PutTheInvoicePolicyBack } from '../../../screenplay/tasks/server/issuer/PutTheInvoicePolicyBack';
import { SetTheInvoicePolicy } from '../../../screenplay/tasks/server/issuer/SetTheInvoicePolicy';
import { PEOPLE } from '../../../tests/support/people';

const { admin } = PEOPLE;

test.describe('"Require online for invoice issue" and the claim window', { tag: ['@integration', '@api'] }, () => {
  test.afterEach(async ({ apiActor }) => {
    await apiActor(admin).attemptsTo(PutTheInvoicePolicyBack.now());
  });

  test('switching it on and off is read back, and the window is left alone', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now());

    await test.step('switch it on', async () => {
      await when(theAdmin).performs(SetTheInvoicePolicy.to({ requireOnline: true }));

      await then(theAdmin)
        .shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().hasTheUsualShape(), TheInvoicePolicy.inTheAnswer().requiresOnline(true))
        .and(
          TheInvoicePolicy.inTheAnswer().keepsTheNotedClaimWindow(),
          TheInvoicePolicy.onTheServer().isAsNotedExcept({ requireOnline: true }),
        );
    });

    await test.step('switch it off', async () => {
      await when(theAdmin).performs(SetTheInvoicePolicy.to({ requireOnline: false }));

      await then(theAdmin)
        .shouldSee(TheAnswer.latest().isOk(), TheInvoicePolicy.inTheAnswer().requiresOnline(false))
        .and(TheInvoicePolicy.onTheServer().isAsNotedExcept({ requireOnline: false }));
    });
  });

  test('the claim window takes 1 to 1440 minutes, and leaving it out keeps it', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now());

    for (const minutes of [30, 1, 1440]) {
      await test.step(`a window of ${minutes} minutes`, async () => {
        await when(theAdmin).performs(SetTheInvoicePolicy.to({ claimWindowMinutes: minutes }));

        await then(theAdmin)
          .shouldSee(TheAnswer.latest().isOk(), TheInvoicePolicy.inTheAnswer().hasTheClaimWindow(minutes))
          .and(TheInvoicePolicy.onTheServer().hasTheClaimWindow(minutes));
      });
    }

    await test.step('only the other field: the window stays as the last call set it', async () => {
      await when(theAdmin).performs(SetTheInvoicePolicy.to({ requireOnline: false }));

      await then(theAdmin).shouldSee(TheAnswer.latest().isOk(), TheInvoicePolicy.inTheAnswer().hasTheClaimWindow(1440));
    });
  });

  for (const minutes of [0, 1441]) {
    test(`a window of ${minutes} minutes is refused as INVALID, and nothing changes`, async ({ apiActor }) => {
      const theAdmin = apiActor(admin);

      await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now());
      await when(theAdmin).performs(SetTheInvoicePolicy.to({ claimWindowMinutes: minutes }));

      await then(theAdmin).shouldSee(TheAnswer.latest().isRefusal('INVALID'), TheInvoicePolicy.onTheServer().isAsNotedExcept());
    });
  }

  test('a window that is not a whole number, and a switch that is not true or false, are refused', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now());

    for (const minutes of [-5, 1.5, 'x', null]) {
      await test.step(`a window of ${JSON.stringify(minutes)}`, async () => {
        await when(theAdmin).performs(SetTheInvoicePolicy.to({ claimWindowMinutes: minutes }));

        await then(theAdmin).shouldSee(TheAnswer.latest().isRefused(), TheInvoicePolicy.onTheServer().isAsNotedExcept());
      });
    }

    for (const value of ['yes', 1, null]) {
      await test.step(`a switch of ${JSON.stringify(value)}`, async () => {
        await when(theAdmin).performs(SetTheInvoicePolicy.to({ requireOnline: value }));

        await then(theAdmin).shouldSee(TheAnswer.latest().isRefused(), TheInvoicePolicy.onTheServer().isAsNotedExcept());
      });
    }
  });

  test('the same request number and content acts once', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);
    const requestNumber = RequestNumber.fresh();

    await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now(), SetTheInvoicePolicy.to({ claimWindowMinutes: 45 }).withRequestNumber(requestNumber));
    await when(theAdmin).performs(SetTheInvoicePolicy.to({ claimWindowMinutes: 45 }).withRequestNumber(requestNumber));

    await then(theAdmin).shouldSee(TheAnswer.latest().isOk(), TheInvoicePolicy.inTheAnswer().hasTheClaimWindow(45));
  });

  test('the same request number with different content is refused, and nothing changes', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);
    const requestNumber = RequestNumber.fresh();

    await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now(), SetTheInvoicePolicy.to({ claimWindowMinutes: 45 }).withRequestNumber(requestNumber));
    await when(theAdmin).performs(SetTheInvoicePolicy.to({ claimWindowMinutes: 50 }).withRequestNumber(requestNumber));

    await then(theAdmin).shouldSee(TheAnswer.latest().isError('REQUEST_ID_REUSED'), TheInvoicePolicy.onTheServer().hasTheClaimWindow(45));
  });
});
