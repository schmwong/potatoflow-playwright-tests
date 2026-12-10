/**
 * @fileoverview NoteTheInvoicePolicy: remember the invoice policy as it is now, so a test can put it back
 * (see PutTheInvoicePolicyBack) and compare against it.
 * @module tasks/server/issuer/NoteTheInvoicePolicy
 * @category Tasks
 */
import type { ServerAnswer } from '../../../abilities/CallAPI';
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import { ReadTheInvoiceComputer } from './ReadTheInvoiceComputer';

export interface InvoicePolicy {
  requireOnline: boolean;
  claimWindowMinutes: number;
}

export class NoteTheInvoicePolicy implements Task {
  static now(): NoteTheInvoicePolicy {
    return new NoteTheInvoicePolicy();
  }

  getStepName(): string {
    return 'Note the invoice policy as it is';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(ReadTheInvoiceComputer.now());
    const { body } = actor.mustRecall<ServerAnswer>(MEMORY.theAnswer);
    const policy: InvoicePolicy = { requireOnline: body.issuer?.requireOnline, claimWindowMinutes: body.claimWindowMinutes };
    actor.remember(MEMORY.policyAtTheStart, policy);
  }
}
