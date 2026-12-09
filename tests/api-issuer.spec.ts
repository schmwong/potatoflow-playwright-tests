import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test';
import { apiGet, apiPost, expectError, expectRefusal, expectRefused, freshRequestId, readJson } from './support/api';
import { PEOPLE, type Person } from './support/people';
import { ROUTES } from './support/routes';

/**
 * The computer that issues invoices, its settings and its number blocks (docs/contract/e2e-contract.md,
 * section 4, "Routes the screens call"). These are the routes behind `screen-settings`, `screen-issuer` and
 * `home-invoice-computer`. The screens themselves cannot be reached in a contract run (section 2, "Missing"),
 * so the rules are checked here through the routes, the way the contract allows. Nothing is printed from a
 * response: assertions compare statuses, codes, booleans and the fields the contract names.
 *
 * What is written in the contract: the bodies and answers of each route, the three claim answers
 * (`GRANTED`, `WAITING`, `ALREADY_HOLDER`), the window of 1 to 1440 minutes and the codes `NOT_ALLOWED`,
 * `NOT_FOUND`, `STALE_VIEW`, `INVALID`. What is not written there, and is taken from the owner's description
 * and from a live run: a claim by a manager when nobody has ever held it is granted at once; a claim while
 * someone holds it, or after an admin revoked, waits for the admin; "Require online" refuses every claim.
 * Those are marked "owner's rule" below and are a gap to close in the contract.
 */

const { admin, anna, ben, vic } = PEOPLE;
const FIRST_PAGE = { after: 0, limit: 500 } as const;

type Json = Record<string, any>;

async function readIssuer(request: APIRequestContext): Promise<Json> {
  const res = await apiGet(request, ROUTES.issuer, { as: admin });
  expect(res.status(), 'issuer read status').toBe(200);
  return readJson(res);
}

async function expectOk(res: APIResponse): Promise<Json> {
  const body = await readJson(res);
  expect(res.status(), 'status').toBe(200);
  expect(body.ok, 'ok').toBe(true);
  return body;
}

/** The shape of `issuer` in every answer that carries it (section 4). */
function expectIssuerShape(issuer: Json | undefined): void {
  expect(issuer, 'issuer comes back').toBeDefined();
  expect(typeof issuer?.requireOnline, 'requireOnline is true or false').toBe('boolean');
  for (const key of ['holder', 'claim'] as const) {
    expect(issuer?.[key] === null || typeof issuer?.[key] === 'object', `${key} is null or an object`).toBe(true);
  }
  const holder = issuer?.holder;
  if (holder) {
    expect(typeof holder.userId, 'holder.userId').toBe('string');
    expect(typeof holder.deviceId, 'holder.deviceId').toBe('string');
    expect(typeof holder.since, 'holder.since').toBe('string');
    expect('lastSyncAt' in holder, 'holder.lastSyncAt is there (null if that computer never pulled)').toBe(true);
    expect(holder.lastSyncAt === null || typeof holder.lastSyncAt === 'string', 'lastSyncAt is null or text').toBe(true);
  }
  const claim = issuer?.claim;
  if (claim) {
    expect(typeof claim.userId, 'claim.userId').toBe('string');
    expect(typeof claim.deviceId, 'claim.deviceId').toBe('string');
    expect(typeof claim.requestedAt, 'claim.requestedAt').toBe('string');
  }
}

function expectHolder(issuer: Json, who: Person | null): void {
  if (who === null) {
    expect(issuer.holder, 'nobody holds it').toBeNull();
    return;
  }
  expect([issuer.holder?.userId, issuer.holder?.deviceId], 'who holds it').toEqual([who.personId, who.deviceId]);
}

function expectWaiting(issuer: Json, who: Person | null): void {
  if (who === null) {
    expect(issuer.claim, 'nobody waits').toBeNull();
    return;
  }
  expect([issuer.claim?.userId, issuer.claim?.deviceId], 'who waits').toEqual([who.personId, who.deviceId]);
}

const asAdmin = (request: APIRequestContext, route: string, body: Json = {}) => apiPost(request, route, body, { as: admin });
const claim = (request: APIRequestContext, who: Person) => apiPost(request, ROUTES.claim, {}, { as: who });

test.describe('The computer that issues invoices', { tag: ['@api', '@integration'] }, () => {
  // The order matters: the first claim of a run is only "immediate" while nobody has ever held it, and
  // only this file changes the holder. One database per run, one worker, so the tests run in this order.
  test.describe.serial('who holds it, who waits, and what the admin decides', () => {
    test('a fresh run: nobody holds it, nobody waits, and the two managers’ computers can be chosen', async ({ request }) => {
      const body = await readIssuer(request);
      expectIssuerShape(body.issuer);
      expectHolder(body.issuer, null);
      expectWaiting(body.issuer, null);

      expect(Number.isInteger(body.claimWindowMinutes), 'claimWindowMinutes is a whole number').toBe(true);
      expect(body.claimWindowMinutes).toBeGreaterThanOrEqual(1);
      expect(body.claimWindowMinutes).toBeLessThanOrEqual(1440);

      expect(Array.isArray(body.candidates), 'candidates is a list').toBe(true);
      const candidates: Json[] = body.candidates;
      for (const manager of [anna, ben]) {
        expect(candidates.some((c) => c.userId === manager.personId && c.deviceId === manager.deviceId), `${manager.personId} can be chosen`).toBe(true);
      }
      for (const other of [vic, admin]) {
        expect(candidates.some((c) => c.userId === other.personId), `${other.personId} cannot be chosen`).toBe(false);
      }
    });

    test('owner’s rule: a manager claiming while nobody has ever held it is granted at once', async ({ request }) => {
      const body = await expectOk(await claim(request, anna));
      expect(body.status).toBe('GRANTED');
      expectIssuerShape(body.issuer);
      expectHolder(body.issuer, anna);
      expectWaiting(body.issuer, null);
      expectHolder((await readIssuer(request)).issuer, anna);
    });

    test('the same manager claiming again is told they already hold it', async ({ request }) => {
      const body = await expectOk(await claim(request, anna));
      expect(body.status).toBe('ALREADY_HOLDER');
      expectHolder(body.issuer, anna);
    });

    test('the admin sees when the holder last synced, once the holder has pulled', async ({ request }) => {
      const before = Date.now();
      expect((await apiGet(request, ROUTES.pull, { as: anna, params: FIRST_PAGE })).status(), 'the holder pulls').toBe(200);
      const { issuer } = await readIssuer(request);
      expectIssuerShape(issuer);
      expectHolder(issuer, anna);
      expect(typeof issuer.holder.lastSyncAt, 'lastSyncAt is text after a pull').toBe('string');
      const at = Date.parse(issuer.holder.lastSyncAt);
      expect(Number.isNaN(at), 'lastSyncAt is a time').toBe(false);
      expect(at, 'lastSyncAt is not before the pull').toBeGreaterThanOrEqual(before - 5000);
    });

    test('owner’s rule: another manager claiming while someone holds it waits for the admin', async ({ request }) => {
      const body = await expectOk(await claim(request, ben));
      expect(body.status).toBe('WAITING');
      expectHolder(body.issuer, anna);
      expectWaiting(body.issuer, ben);

      const { issuer } = await readIssuer(request);
      expectIssuerShape(issuer);
      expectHolder(issuer, anna);
      expectWaiting(issuer, ben);
    });

    test('deciding needs an answer: without "approve" it is unreadable and the request still waits', async ({ request }) => {
      await expectError(await asAdmin(request, ROUTES.decide, {}), 'BAD_REQUEST');
      expectWaiting((await readIssuer(request)).issuer, ben);
    });

    test('the admin turns a request down: nobody waits and the holder is unchanged', async ({ request }) => {
      const body = await expectOk(await asAdmin(request, ROUTES.decide, { approve: false }));
      expectIssuerShape(body.issuer);
      expectWaiting(body.issuer, null);
      expectHolder(body.issuer, anna);
      expectWaiting((await readIssuer(request)).issuer, null);
    });

    test('deciding when nothing waits is NOT_FOUND', async ({ request }) => {
      await expectRefusal(await asAdmin(request, ROUTES.decide, { approve: true }), 'NOT_FOUND');
    });

    test('the admin approves a request: the one who asked now holds it and nobody waits', async ({ request }) => {
      expect((await expectOk(await claim(request, ben))).status).toBe('WAITING');
      const body = await expectOk(await asAdmin(request, ROUTES.decide, { approve: true }));
      expectIssuerShape(body.issuer);
      expectHolder(body.issuer, ben);
      expectWaiting(body.issuer, null);
      expectHolder((await readIssuer(request)).issuer, ben);
    });

    test('the admin takes it away: nobody holds it', async ({ request }) => {
      const body = await expectOk(await asAdmin(request, ROUTES.revoke));
      expectIssuerShape(body.issuer);
      expectHolder(body.issuer, null);
      expectHolder((await readIssuer(request)).issuer, null);
    });

    test('owner’s rule: after an admin has taken it away, a manager’s claim waits for approval', async ({ request }) => {
      const body = await expectOk(await claim(request, anna));
      expect(body.status).toBe('WAITING');
      expectHolder(body.issuer, null);
      expectWaiting(body.issuer, anna);

      // Another manager cannot jump the queue while a request waits (owner's rule; the code is listed in section 4).
      await expectRefusal(await claim(request, ben), 'STALE_VIEW');

      expectWaiting((await expectOk(await asAdmin(request, ROUTES.decide, { approve: false }))).issuer, null);
    });

    test('the admin chooses a manager’s computer, and choosing another replaces it', async ({ request }) => {
      const first = await expectOk(await asAdmin(request, ROUTES.assign, { targetUserId: anna.personId, targetDeviceId: anna.deviceId }));
      expectIssuerShape(first.issuer);
      expectHolder(first.issuer, anna);
      expectHolder((await readIssuer(request)).issuer, anna);

      const second = await expectOk(await asAdmin(request, ROUTES.assign, { targetUserId: ben.personId, targetDeviceId: ben.deviceId }));
      expectHolder(second.issuer, ben);
      expectHolder((await readIssuer(request)).issuer, ben);
    });

    test('only a manager’s own computer can be chosen: a viewer, or a device that is not theirs, is NOT_FOUND', async ({ request }) => {
      await expectRefusal(await asAdmin(request, ROUTES.assign, { targetUserId: vic.personId, targetDeviceId: vic.deviceId }), 'NOT_FOUND');
      await expectRefusal(await asAdmin(request, ROUTES.assign, { targetUserId: anna.personId, targetDeviceId: 'e2e-no-such-device' }), 'NOT_FOUND');
      expectHolder((await readIssuer(request)).issuer, ben);
    });

    test('the admin takes it away again, so nobody holds it', async ({ request }) => {
      expectHolder((await expectOk(await asAdmin(request, ROUTES.revoke))).issuer, null);
    });

    test('owner’s rule: with "Require online" on, no manager can claim it', async ({ request }) => {
      const before = (await readIssuer(request)).issuer.requireOnline;
      try {
        await expectOk(await asAdmin(request, ROUTES.policy, { requireOnline: true }));
        await expectRefusal(await claim(request, anna), 'NOT_ALLOWED');
        const { issuer } = await readIssuer(request);
        expectHolder(issuer, null);
        expectWaiting(issuer, null);
      } finally {
        await asAdmin(request, ROUTES.policy, { requireOnline: before });
      }
    });
  });

  test.describe('"Require online for invoice issue" and the claim window', () => {
    const readPolicy = async (request: APIRequestContext) => {
      const body = await readIssuer(request);
      return { requireOnline: body.issuer.requireOnline as boolean, claimWindowMinutes: body.claimWindowMinutes as number };
    };

    test('switching it on and off is read back, and the window is left alone', async ({ request }) => {
      const start = await readPolicy(request);
      try {
        const on = await expectOk(await asAdmin(request, ROUTES.policy, { requireOnline: true }));
        expectIssuerShape(on.issuer);
        expect(on.issuer.requireOnline).toBe(true);
        expect(on.claimWindowMinutes, 'a field left out keeps its value').toBe(start.claimWindowMinutes);
        expect(await readPolicy(request)).toEqual({ requireOnline: true, claimWindowMinutes: start.claimWindowMinutes });

        const off = await expectOk(await asAdmin(request, ROUTES.policy, { requireOnline: false }));
        expect(off.issuer.requireOnline).toBe(false);
        expect(await readPolicy(request)).toEqual({ requireOnline: false, claimWindowMinutes: start.claimWindowMinutes });
      } finally {
        await asAdmin(request, ROUTES.policy, start);
      }
    });

    test('the claim window takes 1 to 1440 minutes, and leaving it out keeps it', async ({ request }) => {
      const start = await readPolicy(request);
      try {
        for (const minutes of [30, 1, 1440]) {
          const body = await expectOk(await asAdmin(request, ROUTES.policy, { claimWindowMinutes: minutes }));
          expect(body.claimWindowMinutes, `answer for ${minutes}`).toBe(minutes);
          expect((await readPolicy(request)).claimWindowMinutes, `read back ${minutes}`).toBe(minutes);
        }
        // Only the other field this time: the window stays as the last call set it.
        const kept = await expectOk(await asAdmin(request, ROUTES.policy, { requireOnline: start.requireOnline }));
        expect(kept.claimWindowMinutes, 'window kept').toBe(1440);
      } finally {
        await asAdmin(request, ROUTES.policy, start);
      }
    });

    test('a window outside 1 to 1440 is refused as INVALID, and nothing changes', async ({ request }) => {
      const start = await readPolicy(request);
      for (const minutes of [0, 1441]) {
        await expectRefusal(await asAdmin(request, ROUTES.policy, { claimWindowMinutes: minutes }), 'INVALID');
      }
      expect(await readPolicy(request), 'unchanged after the refusals').toEqual(start);
    });

    test('a window that is not a whole number, and a switch that is not true or false, are refused', async ({ request }) => {
      const start = await readPolicy(request);
      for (const minutes of [-5, 1.5, 'x', null]) {
        await expectRefused(await asAdmin(request, ROUTES.policy, { claimWindowMinutes: minutes }));
      }
      for (const value of ['yes', 1, null]) {
        await expectRefused(await asAdmin(request, ROUTES.policy, { requireOnline: value }));
      }
      expect(await readPolicy(request), 'unchanged after the refusals').toEqual(start);
    });

    test('the same request number and content acts once; different content is refused', async ({ request }) => {
      const start = await readPolicy(request);
      const requestId = freshRequestId();
      try {
        const first = await apiPost(request, ROUTES.policy, { claimWindowMinutes: 45 }, { as: admin, requestId });
        const again = await apiPost(request, ROUTES.policy, { claimWindowMinutes: 45 }, { as: admin, requestId });
        expect((await expectOk(first)).claimWindowMinutes).toBe(45);
        expect((await expectOk(again)).claimWindowMinutes, 'the repeat gives the same answer').toBe(45);

        const other = await apiPost(request, ROUTES.policy, { claimWindowMinutes: 50 }, { as: admin, requestId });
        await expectError(other, 'REQUEST_ID_REUSED');
        expect((await readPolicy(request)).claimWindowMinutes, 'the refused repeat changed nothing').toBe(45);
      } finally {
        await asAdmin(request, ROUTES.policy, start);
      }
    });
  });

  test.describe('Number blocks', () => {
    const readTiers = async (request: APIRequestContext): Promise<Json[]> => {
      const res = await apiGet(request, ROUTES.tiers, { as: admin });
      expect(res.status(), 'tiers read status').toBe(200);
      const body = await readJson(res);
      expect(Array.isArray(body.devices), 'devices is a list').toBe(true);
      return body.devices;
    };
    const rowFor = (rows: Json[], deviceId: string) => rows.find((r) => r.deviceId === deviceId);

    test('every manager’s computer has a block size and a count of numbers left', async ({ request }) => {
      const rows = await readTiers(request);
      for (const manager of [anna, ben]) {
        const row = rowFor(rows, manager.deviceId);
        expect(row, `${manager.deviceId} is listed`).toBeDefined();
        expect(Number.isInteger(row?.blockSize), 'blockSize is a whole number').toBe(true);
        expect(Number.isInteger(row?.unused), 'unused is a whole number').toBe(true);
        expect(row && 'lastGrantedAt' in row, 'lastGrantedAt is there').toBe(true);
        expect(row?.lastGrantedAt === null || typeof row?.lastGrantedAt === 'string', 'lastGrantedAt is null or text').toBe(true);
      }
    });

    test('the admin sets one computer to a 500-number block, and the others stay as they were', async ({ request }) => {
      const before = await readTiers(request);
      const start = rowFor(before, anna.deviceId)?.blockSize;
      const benStart = rowFor(before, ben.deviceId)?.blockSize;
      expect(start, 'a starting size').toBeDefined();
      try {
        const body = await expectOk(await asAdmin(request, ROUTES.tiersSet, { targetDeviceId: anna.deviceId, blockSize: 500 }));
        expect(body.targetDeviceId).toBe(anna.deviceId);
        expect(body.blockSize).toBe(500);

        const after = await readTiers(request);
        expect(rowFor(after, anna.deviceId)?.blockSize, 'read back').toBe(500);
        expect(rowFor(after, ben.deviceId)?.blockSize, 'the other computer is unchanged').toBe(benStart);
      } finally {
        await asAdmin(request, ROUTES.tiersSet, { targetDeviceId: anna.deviceId, blockSize: start });
      }
      expect(rowFor(await readTiers(request), anna.deviceId)?.blockSize, 'restored').toBe(start);
    });

    test('a block size that is not allowed is refused, and a device that is not paired is NOT_FOUND', async ({ request }) => {
      const before = rowFor(await readTiers(request), anna.deviceId)?.blockSize;
      await expectRefusal(await asAdmin(request, ROUTES.tiersSet, { targetDeviceId: anna.deviceId, blockSize: 7 }), 'INVALID');
      for (const size of [0, -1, 'big', null]) {
        await expectRefused(await asAdmin(request, ROUTES.tiersSet, { targetDeviceId: anna.deviceId, blockSize: size }));
      }
      await expectRefusal(await asAdmin(request, ROUTES.tiersSet, { targetDeviceId: 'e2e-no-such-device', blockSize: 500 }), 'NOT_FOUND');
      expect(rowFor(await readTiers(request), anna.deviceId)?.blockSize, 'unchanged after the refusals').toBe(before);
    });
  });
});
