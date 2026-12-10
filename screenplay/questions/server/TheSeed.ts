/**
 * @fileoverview TheSeed: self-validating Questions about the seed summary the actor has read.
 * @module questions/server/TheSeed
 * @category Questions
 */
import { CheckTheSeed } from '../../checks/server/CheckTheSeed';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import type { SeedSummary } from '../../../tests/support/seed';

function aboutTheSeed(name: string, check: (seed: SeedSummary) => CheckTheSeed): Question<void> {
  return {
    getStepName: () => name,
    answeredBy: (actor: Actor) => actor.checks(check(actor.mustRecall<SeedSummary>(MEMORY.theSeedSummary))),
  };
}

export class TheSeed {
  /** The four documented people, with their roles and devices. */
  static holdsTheDocumentedPeople(): Question<void> {
    return aboutTheSeed('The seed holds the four documented people', CheckTheSeed.holdsTheDocumentedPeople);
  }

  static holdsTheDocumentedParties(): Question<void> {
    return aboutTheSeed('The seed holds the documented parties', CheckTheSeed.holdsTheDocumentedParties);
  }

  static holdsTheDocumentedOrders(): Question<void> {
    return aboutTheSeed('The seed holds the documented orders', CheckTheSeed.holdsTheDocumentedOrders);
  }

  static holdsTheDocumentedInvoices(): Question<void> {
    return aboutTheSeed('The seed holds the documented invoices', CheckTheSeed.holdsTheDocumentedInvoices);
  }
}
