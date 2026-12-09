/**
 * @fileoverview CheckTheIssuer: atomic checks of the `issuer` object (who holds the computer that issues invoices,
 * who waits for it) as the issuer routes return it (contract section 4).
 * @module checks/server/CheckTheIssuer
 * @category Checks
 */
import { expect } from '@playwright/test';
import type { Check } from '../../core/Check';
import type { Person } from '../../../tests/support/people';

type Json = Record<string, any>;

export class CheckTheIssuer implements Check {
  private constructor(
    private readonly name: string,
    private readonly verify: () => void,
  ) {}

  getStepName(): string {
    return this.name;
  }

  async performedBy(): Promise<void> {
    this.verify();
  }

  /** The shape of `issuer` in every answer that carries it (section 4). */
  static hasTheUsualShape(issuer: Json | undefined): CheckTheIssuer {
    return new CheckTheIssuer('The issuer has the usual shape', () => {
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
    });
  }

  /** This person's computer holds it, or nobody does (`null`). */
  static isHeldBy(issuer: Json | undefined, who: Person | null): CheckTheIssuer {
    return new CheckTheIssuer(who ? `${who.personId} holds the invoice computer` : 'Nobody holds the invoice computer', () => {
      if (who === null) {
        expect(issuer?.holder, 'nobody holds it').toBeNull();
        return;
      }
      expect([issuer?.holder?.userId, issuer?.holder?.deviceId], 'who holds it').toEqual([who.personId, who.deviceId]);
    });
  }

  /** This person's computer waits for it, or nobody does (`null`). */
  static isWaitingFor(issuer: Json | undefined, who: Person | null): CheckTheIssuer {
    return new CheckTheIssuer(who ? `${who.personId} waits for the invoice computer` : 'Nobody waits for the invoice computer', () => {
      if (who === null) {
        expect(issuer?.claim, 'nobody waits').toBeNull();
        return;
      }
      expect([issuer?.claim?.userId, issuer?.claim?.deviceId], 'who waits').toEqual([who.personId, who.deviceId]);
    });
  }

  /** The holder's last sync is a time, not before `since` (minus a little clock slack). */
  static holderSyncedNotBefore(issuer: Json | undefined, since: number): CheckTheIssuer {
    return new CheckTheIssuer('The holder last synced after the pull', () => {
      expect(typeof issuer?.holder?.lastSyncAt, 'lastSyncAt is text after a pull').toBe('string');
      const at = Date.parse(issuer?.holder?.lastSyncAt);
      expect(Number.isNaN(at), 'lastSyncAt is a time').toBe(false);
      expect(at, 'lastSyncAt is not before the pull').toBeGreaterThanOrEqual(since - 5000);
    });
  }

  /** The claim window is a whole number from 1 to 1440 minutes. */
  static hasASensibleClaimWindow(body: Json): CheckTheIssuer {
    return new CheckTheIssuer('The claim window is 1 to 1440 minutes', () => {
      expect(Number.isInteger(body.claimWindowMinutes), 'claimWindowMinutes is a whole number').toBe(true);
      expect(body.claimWindowMinutes).toBeGreaterThanOrEqual(1);
      expect(body.claimWindowMinutes).toBeLessThanOrEqual(1440);
    });
  }

  /** Both managers' computers can be chosen; the viewer and the admin cannot. */
  static offersTheManagersComputers(body: Json, managers: Person[], others: Person[]): CheckTheIssuer {
    return new CheckTheIssuer('The managers computers can be chosen, nobody else', () => {
      expect(Array.isArray(body.candidates), 'candidates is a list').toBe(true);
      const candidates: Json[] = body.candidates;
      for (const manager of managers) {
        expect(candidates.some((c) => c.userId === manager.personId && c.deviceId === manager.deviceId), `${manager.personId} can be chosen`).toBe(true);
      }
      for (const other of others) {
        expect(candidates.some((c) => c.userId === other.personId), `${other.personId} cannot be chosen`).toBe(false);
      }
    });
  }
}
