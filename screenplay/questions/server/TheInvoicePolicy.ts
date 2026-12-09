/**
 * @fileoverview TheInvoicePolicy: self-validating Questions about "Require online for invoice issue" and the claim
 * window, either as the latest answer carried them (`inTheAnswer`) or as the server says now (`onTheServer`, read
 * as the account admin).
 * @module questions/server/TheInvoicePolicy
 * @category Questions
 */
import { expect } from '@playwright/test';
import { CallAPI, type ServerAnswer } from '../../abilities/CallAPI';
import type { Actor } from '../../core/Actor';
import type { Question } from '../../core/Question';
import { MEMORY } from '../../support/memory';
import type { InvoicePolicy } from '../../tasks/server/issuer/NoteTheInvoicePolicy';
import { PEOPLE } from '../../../tests/support/people';
import { ROUTES } from '../../../tests/support/routes';

export class TheInvoicePolicy {
  private constructor(private readonly source: 'answer' | 'server') {}

  /** The policy in the answer the actor got last. */
  static inTheAnswer(): TheInvoicePolicy {
    return new TheInvoicePolicy('answer');
  }

  /** The policy the server reports now. */
  static onTheServer(): TheInvoicePolicy {
    return new TheInvoicePolicy('server');
  }

  private async read(actor: Actor): Promise<InvoicePolicy> {
    const answer =
      this.source === 'answer'
        ? actor.mustRecall<ServerAnswer>(MEMORY.theAnswer)
        : await actor.abilityTo(CallAPI).send({ method: 'GET', route: ROUTES.issuer, as: PEOPLE.admin });
    return { requireOnline: answer.body.issuer?.requireOnline, claimWindowMinutes: answer.body.claimWindowMinutes };
  }

  private ask(name: string, verify: (policy: InvoicePolicy, actor: Actor) => void): Question<void> {
    return {
      getStepName: () => `${name} (${this.source === 'answer' ? 'in the answer' : 'on the server'})`,
      answeredBy: async (actor: Actor) => verify(await this.read(actor), actor),
    };
  }

  requiresOnline(expected: boolean): Question<void> {
    return this.ask(`Require online is ${expected}`, (policy) => expect(policy.requireOnline, 'requireOnline').toBe(expected));
  }

  hasTheClaimWindow(minutes: number): Question<void> {
    return this.ask(`The claim window is ${minutes} minutes`, (policy) => expect(policy.claimWindowMinutes, 'claim window').toBe(minutes));
  }

  /** The claim window the policy had when the test noted it. */
  keepsTheNotedClaimWindow(): Question<void> {
    return this.ask('The claim window is as it was noted', (policy, actor) =>
      expect(policy.claimWindowMinutes, 'claim window').toBe(actor.mustRecall<InvoicePolicy>(MEMORY.policyAtTheStart).claimWindowMinutes),
    );
  }

  /** The whole policy is as noted, with these fields changed. */
  isAsNotedExcept(changes: Partial<InvoicePolicy> = {}): Question<void> {
    return this.ask('The policy is as noted', (policy, actor) =>
      expect(policy, 'the invoice policy').toEqual({ ...actor.mustRecall<InvoicePolicy>(MEMORY.policyAtTheStart), ...changes }),
    );
  }
}
