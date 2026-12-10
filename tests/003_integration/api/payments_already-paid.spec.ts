/**
 * @fileoverview Integration: Already Paid, what is refused (contract section 4, behind the Already Paid dialogs).
 * Only refusals are checked: a successful Already Paid needs the revision the person looked at (`seenRevisionId`),
 * which the contract does not let a test read, and no route creates an order, so the making of a Paid invoice is for
 * the screens.
 * @category Integration Tests
 */
import { test } from '../../../screenplay/fixtures/test-fixtures';
import { then, when } from '../../../screenplay/bdd/BddHelpers';
import { TheAnswer } from '../../../screenplay/questions/server/TheAnswer';
import { MarkAnOrderAsPaid } from '../../../screenplay/tasks/server/payments/MarkAnOrderAsPaid';
import { TryARoute } from '../../../screenplay/tasks/server/access/TryARoute';
import { PEOPLE } from '../../../tests/support/people';
import { ROUTES } from '../../../tests/support/routes';

const { admin, anna, vic } = PEOPLE;

const waysOfPaying = ['paynow', 'bank_transfer', 'cash'] as const;

/** Requests the server cannot read: something is missing or has the wrong kind of value. */
const unreadable: [string, () => MarkAnOrderAsPaid][] = [
  ['no order', () => MarkAnOrderAsPaid.theUnbilledSeededOrder().without('doId')],
  ['no revision', () => MarkAnOrderAsPaid.theUnbilledSeededOrder().without('seenRevisionId')],
  ['no way of paying', () => MarkAnOrderAsPaid.theUnbilledSeededOrder().without('paymentMode')],
  ['a way of paying that is a number', () => MarkAnOrderAsPaid.theUnbilledSeededOrder().payingBy(5)],
  ['an order that is a number', () => MarkAnOrderAsPaid.theUnbilledSeededOrder().namingTheOrderAs(5)],
];

test.describe('Already Paid: what is refused', { tag: ['@integration', '@api'] }, () => {
  for (const other of [vic, admin]) {
    test(`${other.personId} (${other.role}) cannot mark an order paid`, async ({ apiActor }) => {
      const caller = apiActor(other);

      await when(caller).performs(MarkAnOrderAsPaid.theUnbilledSeededOrder());

      await then(caller).shouldSee(TheAnswer.latest().isError('NOT_ALLOWED'));
    });
  }

  for (const word of ['bitcoin', 'card']) {
    test(`"${word}" is not a way of paying: INVALID`, async ({ apiActor }) => {
      const theManager = apiActor(anna);

      await when(theManager).performs(MarkAnOrderAsPaid.theUnbilledSeededOrder().payingBy(word));

      await then(theManager).shouldSee(TheAnswer.latest().isRefusal('INVALID'));
    });
  }

  for (const mode of waysOfPaying) {
    test(`"${mode}" is a way of paying; with a revision that has moved the order is refused as STALE_VIEW`, async ({ apiActor }) => {
      const theManager = apiActor(anna);

      await when(theManager).performs(MarkAnOrderAsPaid.theUnbilledSeededOrder().payingBy(mode));

      await then(theManager).shouldSee(TheAnswer.latest().isRefusal('STALE_VIEW'));
    });
  }

  test('an order that does not exist is NOT_FOUND', async ({ apiActor }) => {
    const theManager = apiActor(anna);

    await when(theManager).performs(MarkAnOrderAsPaid.anOrderThatDoesNotExist());

    await then(theManager).shouldSee(TheAnswer.latest().isRefusal('NOT_FOUND'));
  });

  for (const [label, request] of unreadable) {
    test(`${label} is BAD_REQUEST`, async ({ apiActor }) => {
      const theManager = apiActor(anna);

      await when(theManager).performs(request());

      await then(theManager).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
    });
  }

  test('a body that is not JSON is BAD_REQUEST, never a 500', async ({ apiActor }) => {
    const theManager = apiActor(anna);

    await when(theManager).performs(TryARoute.toWriteUnreadably(ROUTES.alreadyPaid));

    await then(theManager).shouldSee(TheAnswer.latest().isError('BAD_REQUEST'));
  });
});
