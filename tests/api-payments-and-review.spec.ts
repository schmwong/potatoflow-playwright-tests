import { expect, test } from '@playwright/test';
import { apiGet, apiPost, apiPostRaw, expectError, expectRefusal, readJson } from './support/api';
import { PEOPLE } from './support/people';
import { ROUTES } from './support/routes';
import { readSeedSummary } from './support/seed';

/**
 * What needs a look, and Already Paid (docs/contract/e2e-contract.md, section 4, "Routes the screens call").
 * Behind `review-banner` and the Already Paid dialogs. Only refusals are checked: a successful Already Paid
 * needs the revision the person looked at (`seenRevisionId`), which the contract does not let a test read,
 * and no route creates an order, so the making of a Paid invoice is for the screens. Nothing is printed from
 * a response.
 */

const { admin, anna, ben, vic } = PEOPLE;

test.describe('What needs a look (review/open)', { tag: ['@api', '@integration'] }, () => {
  for (const manager of [anna, ben]) {
    test(`${manager.personId} (manager) reads the list, and a fresh run has nothing that needs a look`, async ({ request }) => {
      const res = await apiGet(request, ROUTES.reviewOpen, { as: manager });
      expect(res.status()).toBe(200);
      const body = await readJson(res);
      expect(Array.isArray(body.items), 'items is a list').toBe(true);
      expect(body.items.length, 'no open items in a fresh run').toBe(0);
    });
  }

  for (const other of [vic, admin]) {
    test(`${other.personId} (${other.role}) cannot read it`, async ({ request }) => {
      await expectError(await apiGet(request, ROUTES.reviewOpen, { as: other }), 'NOT_ALLOWED');
    });
  }
});

test.describe('Already Paid: what is refused', { tag: ['@api', '@integration'] }, () => {
  /** An order that is on no invoice, found in the summary (section 3), never by a written number. */
  const unbilled = () => {
    const found = readSeedSummary().deliveryOrders.find((o) => o.invoice === null);
    expect(found, 'a seeded order on no invoice').toBeDefined();
    return found!;
  };
  /** A revision the person never looked at: the order has "moved", so nothing can be made from it. */
  const MOVED = 'e2e-revision-that-never-was';
  const MODES = ['paynow', 'bank_transfer', 'cash'] as const;

  for (const other of [vic, admin]) {
    test(`${other.personId} (${other.role}) cannot mark an order paid`, async ({ request }) => {
      const res = await apiPost(request, ROUTES.alreadyPaid, { doId: unbilled().id, seenRevisionId: MOVED, paymentMode: 'cash' }, { as: other });
      await expectError(res, 'NOT_ALLOWED');
    });
  }

  for (const word of ['bitcoin', 'card']) {
    test(`"${word}" is not a way of paying: INVALID`, async ({ request }) => {
      const res = await apiPost(request, ROUTES.alreadyPaid, { doId: unbilled().id, seenRevisionId: MOVED, paymentMode: word }, { as: anna });
      await expectRefusal(res, 'INVALID');
    });
  }

  for (const mode of MODES) {
    test(`"${mode}" is a way of paying; with a revision that has moved the order is refused as STALE_VIEW`, async ({ request }) => {
      const res = await apiPost(request, ROUTES.alreadyPaid, { doId: unbilled().id, seenRevisionId: MOVED, paymentMode: mode }, { as: anna });
      await expectRefusal(res, 'STALE_VIEW');
    });
  }

  test('an order that does not exist is NOT_FOUND', async ({ request }) => {
    const res = await apiPost(request, ROUTES.alreadyPaid, { doId: 'e2e-no-such-order', seenRevisionId: MOVED, paymentMode: 'cash' }, { as: anna });
    await expectRefusal(res, 'NOT_FOUND');
  });

  const unreadable: [string, (doId: string) => Record<string, unknown>][] = [
    ['no order', () => ({ seenRevisionId: MOVED, paymentMode: 'cash' })],
    ['no revision', (doId) => ({ doId, paymentMode: 'cash' })],
    ['no way of paying', (doId) => ({ doId, seenRevisionId: MOVED })],
    ['a way of paying that is a number', (doId) => ({ doId, seenRevisionId: MOVED, paymentMode: 5 })],
    ['an order that is a number', () => ({ doId: 5, seenRevisionId: MOVED, paymentMode: 'cash' })],
  ];
  for (const [label, body] of unreadable) {
    test(`${label} is BAD_REQUEST`, async ({ request }) => {
      const res = await apiPost(request, ROUTES.alreadyPaid, body(unbilled().id), { as: anna });
      await expectError(res, 'BAD_REQUEST');
    });
  }

  test('a body that is not JSON is BAD_REQUEST, never a 500', async ({ request }) => {
    await expectError(await apiPostRaw(request, ROUTES.alreadyPaid, '{ this is not json', { as: anna }), 'BAD_REQUEST');
  });
});
