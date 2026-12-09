/**
 * @fileoverview Integration: the computer that issues invoices, who holds it, who waits, and what the account admin
 * decides (contract section 4, "Routes the screens call"). These are the routes behind `screen-issuer` and
 * `home-invoice-computer`.
 * @category Integration Tests
 *
 * What the contract writes: the bodies and answers of each route, the three claim answers (`GRANTED`, `WAITING`,
 * `ALREADY_HOLDER`) and the codes `NOT_ALLOWED`, `NOT_FOUND`, `STALE_VIEW`, `INVALID`. What it does not write, and is
 * taken from the owner's description and a live run, is marked "owner's rule" below and is a gap to close in the
 * contract: a claim when nobody has ever held it is granted at once; a claim while someone holds it, or after an
 * admin took it away, waits for the admin; "Require online" refuses every claim.
 *
 * The order matters: the first claim of a run is only "immediate" while nobody has ever held it, and only this file
 * changes the holder. One database per run and one worker, so the tests run in the order written.
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { given, then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { TheIssuer } from '../../../screenplay/questions/server/TheIssuer';
import { ChooseTheInvoiceComputer } from '../../../screenplay/tasks/server/issuer/ChooseTheInvoiceComputer';
import { ClaimTheInvoiceComputer } from '../../../screenplay/tasks/server/issuer/ClaimTheInvoiceComputer';
import { DecideOnTheClaim } from '../../../screenplay/tasks/server/issuer/DecideOnTheClaim';
import { NoteTheInvoicePolicy } from '../../../screenplay/tasks/server/issuer/NoteTheInvoicePolicy';
import { PutTheInvoicePolicyBack } from '../../../screenplay/tasks/server/issuer/PutTheInvoicePolicyBack';
import { ReadTheInvoiceComputer } from '../../../screenplay/tasks/server/issuer/ReadTheInvoiceComputer';
import { SetTheInvoicePolicy } from '../../../screenplay/tasks/server/issuer/SetTheInvoicePolicy';
import { TakeTheInvoiceComputerAway } from '../../../screenplay/tasks/server/issuer/TakeTheInvoiceComputerAway';
import { PullTheChanges } from '../../../screenplay/tasks/server/sync/PullTheChanges';
import { PEOPLE } from '../../../tests/support/people';

const { admin, anna, ben, vic } = PEOPLE;

test.describe.serial('The computer that issues invoices: who holds it, who waits, what the admin decides', { tag: ['@integration', '@api'] }, () => {
  // A failed test must not leave "Require online" switched on for the rest of the run.
  test.afterEach(async ({ apiActor }) => {
    await apiActor(admin).attemptsTo(PutTheInvoicePolicyBack.now());
  });

  test('a fresh run: nobody holds it, nobody waits, and the two managers’ computers can be chosen', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(ReadTheInvoiceComputer.now());

    await then(theAdmin)
      .shouldSee(TheAnswer.latest().hasStatus(200), TheIssuer.inTheAnswer().hasTheUsualShape())
      .and(
        TheIssuer.inTheAnswer().isHeldBy(null),
        TheIssuer.inTheAnswer().isWaitingFor(null),
        TheIssuer.inTheAnswer().hasASensibleClaimWindow(),
        TheIssuer.inTheAnswer().offersTheManagersComputers(),
      );
  });

  test('owner’s rule: a manager claiming while nobody has ever held it is granted at once', async ({ apiActor }) => {
    const theManager = apiActor(anna);

    await when(theManager).performs(ClaimTheInvoiceComputer.now());

    await then(theManager)
      .shouldSee(TheAnswer.latest().isOk(), TheAnswer.latest().field('status').isEqualTo('GRANTED'), TheIssuer.inTheAnswer().hasTheUsualShape())
      .and(TheIssuer.inTheAnswer().isHeldBy(anna), TheIssuer.inTheAnswer().isWaitingFor(null), TheIssuer.onTheServer().isHeldBy(anna));
  });

  test('the same manager claiming again is told they already hold it', async ({ apiActor }) => {
    const theManager = apiActor(anna);

    await when(theManager).performs(ClaimTheInvoiceComputer.now());

    await then(theManager)
      .shouldSee(TheAnswer.latest().isOk(), TheAnswer.latest().field('status').isEqualTo('ALREADY_HOLDER'))
      .and(TheIssuer.inTheAnswer().isHeldBy(anna));
  });

  test('the admin sees when the holder last synced, once the holder has pulled', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);
    const theHolder = apiActor(anna);
    const before = Date.now();

    await given(theHolder).wasAbleTo(PullTheChanges.firstPage());
    await when(theAdmin).performs(ReadTheInvoiceComputer.now());

    await then(theAdmin)
      .shouldSee(TheAnswer.latest().hasStatus(200), TheIssuer.inTheAnswer().hasTheUsualShape())
      .and(TheIssuer.inTheAnswer().isHeldBy(anna), TheIssuer.inTheAnswer().holderSyncedNotBefore(before));
  });

  test('owner’s rule: another manager claiming while someone holds it waits for the admin', async ({ apiActor }) => {
    const otherManager = apiActor(ben);

    await when(otherManager).performs(ClaimTheInvoiceComputer.now());

    await then(otherManager)
      .shouldSee(TheAnswer.latest().isOk(), TheAnswer.latest().field('status').isEqualTo('WAITING'))
      .and(
        TheIssuer.inTheAnswer().isHeldBy(anna),
        TheIssuer.inTheAnswer().isWaitingFor(ben),
        TheIssuer.onTheServer().hasTheUsualShape(),
        TheIssuer.onTheServer().isHeldBy(anna),
        TheIssuer.onTheServer().isWaitingFor(ben),
      );
  });

  test('deciding needs an answer: without "approve" it is unreadable and the request still waits', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(DecideOnTheClaim.withoutAnAnswer());

    await then(theAdmin).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'), TheIssuer.onTheServer().isWaitingFor(ben));
  });

  test('the admin turns a request down: nobody waits and the holder is unchanged', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(DecideOnTheClaim.turnDown());

    await then(theAdmin)
      .shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().hasTheUsualShape())
      .and(TheIssuer.inTheAnswer().isWaitingFor(null), TheIssuer.inTheAnswer().isHeldBy(anna), TheIssuer.onTheServer().isWaitingFor(null));
  });

  test('deciding when nothing waits is NOT_FOUND', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(DecideOnTheClaim.approve());

    await then(theAdmin).shouldSee(TheAnswer.latest().isRefusal('NOT_FOUND'));
  });

  test('the admin approves a request: the one who asked now holds it and nobody waits', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await given(apiActor(ben)).wasAbleTo(ClaimTheInvoiceComputer.now());
    await when(theAdmin).performs(DecideOnTheClaim.approve());

    await then(theAdmin)
      .shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().hasTheUsualShape())
      .and(TheIssuer.inTheAnswer().isHeldBy(ben), TheIssuer.inTheAnswer().isWaitingFor(null), TheIssuer.onTheServer().isHeldBy(ben));
  });

  test('the admin takes it away: nobody holds it', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(TakeTheInvoiceComputerAway.now());

    await then(theAdmin)
      .shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().hasTheUsualShape())
      .and(TheIssuer.inTheAnswer().isHeldBy(null), TheIssuer.onTheServer().isHeldBy(null));
  });

  test('owner’s rule: after an admin has taken it away, a manager’s claim waits for approval', async ({ apiActor }) => {
    const theManager = apiActor(anna);

    await when(theManager).performs(ClaimTheInvoiceComputer.now());

    await then(theManager)
      .shouldSee(TheAnswer.latest().isOk(), TheAnswer.latest().field('status').isEqualTo('WAITING'))
      .and(TheIssuer.inTheAnswer().isHeldBy(null), TheIssuer.inTheAnswer().isWaitingFor(anna));
  });

  test('owner’s rule: another manager cannot jump the queue while a request waits', async ({ apiActor }) => {
    const otherManager = apiActor(ben);

    await when(otherManager).performs(ClaimTheInvoiceComputer.now());

    await then(otherManager).shouldSee(TheAnswer.latest().isRefusal('STALE_VIEW'));
  });

  test('the admin turns the waiting request down, so nobody waits', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(DecideOnTheClaim.turnDown());

    await then(theAdmin).shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().isWaitingFor(null));
  });

  test('the admin chooses a manager’s computer, and choosing another replaces it', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await test.step('choose Anna’s computer', async () => {
      await when(theAdmin).performs(ChooseTheInvoiceComputer.of(anna));

      await then(theAdmin)
        .shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().hasTheUsualShape())
        .and(TheIssuer.inTheAnswer().isHeldBy(anna), TheIssuer.onTheServer().isHeldBy(anna));
    });

    await test.step('choose Ben’s computer instead', async () => {
      await when(theAdmin).performs(ChooseTheInvoiceComputer.of(ben));

      await then(theAdmin).shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().isHeldBy(ben), TheIssuer.onTheServer().isHeldBy(ben));
    });
  });

  test('only a manager’s own computer can be chosen: a viewer, or a device that is not theirs, is NOT_FOUND', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await test.step('a viewer’s computer', async () => {
      await when(theAdmin).performs(ChooseTheInvoiceComputer.of(vic));

      await then(theAdmin).shouldSee(TheAnswer.latest().isRefusal('NOT_FOUND'));
    });

    await test.step('a device that is not the manager’s', async () => {
      await when(theAdmin).performs(ChooseTheInvoiceComputer.ofPersonWithDevice(anna, 'e2e-no-such-device'));

      await then(theAdmin).shouldSee(TheAnswer.latest().isRefusal('NOT_FOUND'), TheIssuer.onTheServer().isHeldBy(ben));
    });
  });

  test('the admin takes it away again, so nobody holds it', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);

    await when(theAdmin).performs(TakeTheInvoiceComputerAway.now());

    await then(theAdmin).shouldSee(TheAnswer.latest().isOk(), TheIssuer.inTheAnswer().isHeldBy(null));
  });

  test('owner’s rule: with "Require online" on, no manager can claim it', async ({ apiActor }) => {
    const theAdmin = apiActor(admin);
    const theManager = apiActor(anna);

    await given(theAdmin).wasAbleTo(NoteTheInvoicePolicy.now()).and(SetTheInvoicePolicy.to({ requireOnline: true }));
    await when(theManager).performs(ClaimTheInvoiceComputer.now());

    await then(theManager)
      .shouldSee(TheAnswer.latest().isRefusal('NOT_ALLOWED'))
      .and(TheIssuer.onTheServer().isHeldBy(null), TheIssuer.onTheServer().isWaitingFor(null));
  });
});
