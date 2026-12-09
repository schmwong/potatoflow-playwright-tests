/**
 * @fileoverview TheEverythingPulled: self-validating Question about the text of every bundle a person pulled from
 * the start to the end. The shape of a bundle is not the contract, so only its text is searched.
 * @module questions/server/TheEverythingPulled
 * @category Questions
 */
import { expect } from '@playwright/test';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import type { SeedSummary } from '../../../tests/support/seed';

export class TheEverythingPulled {
  /** The number of every seeded order, and of the issued invoice, appears as text in the bundles. */
  static mentionsEverySeededOrderAndTheIssuedInvoice(): Question<void> {
    return {
      getStepName: () => 'Every seeded order and the issued invoice are in what was pulled',
      answeredBy: async (actor: Actor) => {
        const text = actor.mustRecall<string>(MEMORY.everythingPulled);
        const seed = actor.mustRecall<SeedSummary>(MEMORY.theSeedSummary);
        for (const o of seed.deliveryOrders) {
          expect(text.includes(o.number), `order ${o.number} is in what was read`).toBe(true);
        }
        for (const i of seed.invoices.filter((x) => x.status === 'ISSUED')) {
          expect(text.includes(String(i.number)), `invoice ${i.number} is in what was read`).toBe(true);
        }
      },
    };
  }
}
