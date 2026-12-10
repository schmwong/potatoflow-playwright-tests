/**
 * @fileoverview CheckTheSeed: atomic checks of the seed summary file (contract section 3) against what the
 * contract says is seeded. Numbers and ids are read from the summary, never written here.
 * @module checks/server/CheckTheSeed
 * @category Checks
 */
import { expect } from '@playwright/test';
import type { Check } from '../../core/Check';
import { PEOPLE } from '../../../tests/support/people';
import type { SeedSummary } from '../../../tests/support/seed';

export class CheckTheSeed implements Check {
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

  /** The four documented people, with their roles and devices. */
  static holdsTheDocumentedPeople(seed: SeedSummary): CheckTheSeed {
    return new CheckTheSeed('The four documented people are seeded', () => {
      for (const p of Object.values(PEOPLE)) {
        const seeded = seed.people.find((s) => s.userId === p.personId);
        expect(seeded, `${p.personId} is seeded`).toBeDefined();
        expect(seeded?.role, `${p.personId} role (lower case)`).toBe(p.role);
        expect(seeded?.deviceId, `${p.personId} device`).toBe(p.deviceId);
      }
    });
  }

  /** Two billed parties, two receivers, and a temple is never billed. */
  static holdsTheDocumentedParties(seed: SeedSummary): CheckTheSeed {
    return new CheckTheSeed('Two parties are billed, two receive, a temple is never billed', () => {
      const plays = (code: string) => seed.parties.find((p) => p.code === code)?.plays;
      expect([plays('ACME'), plays('BETA')]).toEqual(['billed', 'billed']);
      expect([plays('STALL'), plays('TEMPLE')]).toEqual(['receiver', 'receiver']);
      expect(seed.deliveryOrders.some((o) => o.billed === 'TEMPLE')).toBe(false);
    });
  }

  /** Who receives, who pays and which invoice holds each of the four seeded orders. */
  static holdsTheDocumentedOrders(seed: SeedSummary): CheckTheSeed {
    return new CheckTheSeed('The four orders say who receives, who pays and which invoice holds them', () => {
      expect(seed.deliveryOrders.length, 'four seeded orders').toBe(4);

      // Invoice statuses are upper case in the summary: ISSUED or DRAFT (section 3, "Case matters").
      const issued = findOrder(seed, 'TEMPLE', 'ACME', 'ISSUED');
      expect(issued.number).toMatch(/^DO-/);
      expect(issued.invoice?.number).toMatch(/^INV-/);

      expect(findOrder(seed, 'STALL', 'ACME', null).number).toMatch(/^DO-/);

      const onDraft = findOrder(seed, 'STALL', 'BETA', 'DRAFT');
      expect(onDraft.number).toMatch(/^DO-/);
      expect(onDraft.invoice?.number).toBeNull(); // a draft has no number yet

      expect(findOrder(seed, 'TEMPLE', 'BETA', null).number).toMatch(/^DO-/);

      expect(new Set(seed.deliveryOrders.map((o) => o.number)).size, 'every order has its own number').toBe(4);
    });
  }

  /** One ISSUED invoice (billed to ACME) and one DRAFT (billed to BETA), and no other. */
  static holdsTheDocumentedInvoices(seed: SeedSummary): CheckTheSeed {
    return new CheckTheSeed('One invoice is issued to ACME and one is a draft for BETA', () => {
      const issued = seed.invoices.filter((i) => i.status === 'ISSUED');
      const drafts = seed.invoices.filter((i) => i.status === 'DRAFT');
      expect(issued.map((i) => i.billed)).toEqual(['ACME']);
      expect(issued[0]?.number, 'the issued invoice is the one on the issued order').toBe(findOrder(seed, 'TEMPLE', 'ACME', 'ISSUED').invoice?.number);
      expect(drafts.map((i) => i.billed)).toEqual(['BETA']);
      expect(seed.invoices.length, 'no other invoices').toBe(2);
    });
  }
}

/** An order is found by who receives, who pays and which invoice holds it. */
function findOrder(seed: SeedSummary, receiver: string, billed: string, invoice: 'ISSUED' | 'DRAFT' | null) {
  const found = seed.deliveryOrders.filter(
    (o) => o.receiver === receiver && o.billed === billed && (invoice === null ? o.invoice === null : o.invoice?.status === invoice),
  );
  expect(found.length, `orders from ${receiver} billed to ${billed} on ${invoice ?? 'no invoice'}`).toBe(1);
  return found[0]!;
}
