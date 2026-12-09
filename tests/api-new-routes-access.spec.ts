import { expect, test } from '@playwright/test';
import { apiGet, apiPost, apiPostRaw, expectError, expectTurnedAway } from './support/api';
import { PEOPLE, type Person } from './support/people';
import { ROUTES } from './support/routes';

/**
 * Who may call the routes the new screens use, and how they refuse everyone else (docs/contract/e2e-contract.md,
 * section 4). The order of the checks is sign-in, then role, then the shape of the request, then the device.
 * Nothing is printed from a response.
 *
 * Every route here is called with a well-formed body, so a refusal can only be about the caller. The
 * state-changing ones are chosen so that, if a refusal were ever missing, the request would change nothing
 * that matters to another test (this file runs after the one that owns the issuer settings).
 */

const { admin, anna, ben, vic } = PEOPLE;
type Json = Record<string, unknown>;

/** Routes for the account admin only (section 4, "Who may call"). */
const ADMIN_GETS: string[] = [ROUTES.issuer, ROUTES.tiers];
const ADMIN_POSTS: [string, Json][] = [
  [ROUTES.assign, { targetUserId: anna.personId, targetDeviceId: anna.deviceId }],
  [ROUTES.revoke, {}],
  [ROUTES.decide, { approve: true }],
  [ROUTES.policy, { requireOnline: false }],
  [ROUTES.tiersSet, { targetDeviceId: anna.deviceId, blockSize: 20 }],
];

/** Routes for a manager only. */
const MANAGER_GETS: string[] = [ROUTES.reviewOpen];
const MANAGER_POSTS: [string, Json][] = [
  [ROUTES.claim, {}],
  [ROUTES.alreadyPaid, { doId: 'e2e-any-order', seenRevisionId: 'e2e-any-revision', paymentMode: 'cash' }],
];

test.describe('Who may call the new routes', { tag: ['@api', '@integration', '@rbac'] }, () => {
  for (const who of [anna, vic]) {
    for (const route of ADMIN_GETS) {
      test(`${who.personId} (${who.role}) cannot read ${route}`, async ({ request }) => {
        await expectError(await apiGet(request, route, { as: who }), 'NOT_ALLOWED');
      });
    }
    for (const [route, body] of ADMIN_POSTS) {
      test(`${who.personId} (${who.role}) cannot call ${route}`, async ({ request }) => {
        await expectError(await apiPost(request, route, body, { as: who }), 'NOT_ALLOWED');
      });
    }
  }

  for (const who of [vic, admin]) {
    for (const route of MANAGER_GETS) {
      test(`${who.personId} (${who.role}) cannot read ${route}`, async ({ request }) => {
        await expectError(await apiGet(request, route, { as: who }), 'NOT_ALLOWED');
      });
    }
    for (const [route, body] of MANAGER_POSTS) {
      test(`${who.personId} (${who.role}) cannot call ${route}`, async ({ request }) => {
        await expectError(await apiPost(request, route, body, { as: who }), 'NOT_ALLOWED');
      });
    }
  }
});

test.describe('The new routes turn away anyone who is not signed in as themselves', { tag: ['@api', '@integration', '@rbac'] }, () => {
  const gets: [string, Person][] = [...ADMIN_GETS.map((r): [string, Person] => [r, admin]), ...MANAGER_GETS.map((r): [string, Person] => [r, anna])];
  const posts: [string, Json, Person][] = [
    ...ADMIN_POSTS.map(([r, b]): [string, Json, Person] => [r, b, admin]),
    ...MANAGER_POSTS.map(([r, b]): [string, Json, Person] => [r, b, anna]),
  ];

  for (const [route, who] of gets) {
    test(`GET ${route}: no Authorization header`, async ({ request }) => {
      await expectTurnedAway(await apiGet(request, route, { deviceId: who.deviceId }));
    });
    test(`GET ${route}: another person’s device`, async ({ request }) => {
      await expectTurnedAway(await apiGet(request, route, { as: who, deviceId: ben.deviceId === who.deviceId ? anna.deviceId : ben.deviceId }));
    });
  }

  for (const [route, body, who] of posts) {
    test(`POST ${route}: no Authorization header`, async ({ request }) => {
      await expectTurnedAway(await apiPost(request, route, body, { deviceId: who.deviceId }));
    });
    test(`POST ${route}: another person’s device`, async ({ request }) => {
      await expectTurnedAway(await apiPost(request, route, body, { as: who, deviceId: ben.deviceId === who.deviceId ? anna.deviceId : ben.deviceId }));
    });
  }
});

test.describe('The new routes refuse what they cannot read, plainly', { tag: ['@api', '@integration', '@rbac'] }, () => {
  const posts: [string, Person][] = [
    ...ADMIN_POSTS.map(([r]): [string, Person] => [r, admin]),
    ...MANAGER_POSTS.map(([r]): [string, Person] => [r, anna]),
  ];

  for (const [route, who] of posts) {
    test(`POST ${route}: a body that is not JSON is BAD_REQUEST, never a 500`, async ({ request }) => {
      await expectError(await apiPostRaw(request, route, '{ this is not json', { as: who }), 'BAD_REQUEST');
    });
    test(`GET ${route}: a read on a write route is METHOD_NOT_ALLOWED`, async ({ request }) => {
      await expectError(await apiGet(request, route, { as: who }), 'METHOD_NOT_ALLOWED');
    });
  }

  for (const route of [...ADMIN_GETS, ...MANAGER_GETS]) {
    const who = ADMIN_GETS.includes(route) ? admin : anna;
    test(`POST ${route}: a write on a read route is METHOD_NOT_ALLOWED`, async ({ request }) => {
      await expectError(await apiPost(request, route, {}, { as: who }), 'METHOD_NOT_ALLOWED');
    });
  }
});
