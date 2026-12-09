/**
 * @fileoverview Test data for the HTTP specs: request numbers, display names nobody else uses, and the lists of
 * routes by who may call them.
 * @module support/data/requests
 */
import { freshRequestId } from '../../../tests/support/api';
import { PEOPLE } from '../../../tests/support/people';
import { ROUTES } from '../../../tests/support/routes';

/** A request number to put on a request that will be repeated. */
export class RequestNumber {
  static fresh(): string {
    return freshRequestId();
  }
}

/** A display name that nobody else in the run has, so tests never meet each other's people. */
export class DisplayName {
  private static counter = 0;

  static unique(alias: string): string {
    DisplayName.counter += 1;
    return `E2E ${alias} ${Date.now().toString(36)}${DisplayName.counter.toString(36)}`.toUpperCase();
  }
}

type Fields = Record<string, unknown>;

/**
 * The routes the new screens use, by who may call them (contract section 4, "Who may call"). Every one is called
 * with a well-formed body, so a refusal can only be about the caller. The state-changing ones are chosen so that,
 * if a refusal were ever missing, the request would change nothing that matters to another test.
 */
export const NEW_ROUTES = {
  adminReads: [ROUTES.issuer, ROUTES.tiers] as string[],
  adminWrites: [
    [ROUTES.assign, { targetUserId: PEOPLE.anna.personId, targetDeviceId: PEOPLE.anna.deviceId }],
    [ROUTES.revoke, {}],
    [ROUTES.decide, { approve: true }],
    [ROUTES.policy, { requireOnline: false }],
    [ROUTES.tiersSet, { targetDeviceId: PEOPLE.anna.deviceId, blockSize: 20 }],
  ] as [string, Fields][],
  managerReads: [ROUTES.reviewOpen] as string[],
  managerWrites: [
    [ROUTES.claim, {}],
    [ROUTES.alreadyPaid, { doId: 'e2e-any-order', seenRevisionId: 'e2e-any-revision', paymentMode: 'cash' }],
  ] as [string, Fields][],
};
