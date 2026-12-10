/**
 * @fileoverview PutTheInvoicePolicyBack: set the invoice policy to what NoteTheInvoicePolicy remembered, if it
 * remembered anything. Used in `test.afterEach`, so a failed test cannot leave a setting changed.
 * @module tasks/server/issuer/PutTheInvoicePolicyBack
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { MEMORY } from '../../../support/memory';
import type { InvoicePolicy } from './NoteTheInvoicePolicy';
import { SetTheInvoicePolicy } from './SetTheInvoicePolicy';

export class PutTheInvoicePolicyBack implements Task {
  static now(): PutTheInvoicePolicyBack {
    return new PutTheInvoicePolicyBack();
  }

  getStepName(): string {
    return 'Put the invoice policy back';
  }

  async performAs(actor: Actor): Promise<void> {
    const policy = actor.recalls<InvoicePolicy>(MEMORY.policyAtTheStart);
    if (!policy) return;
    await actor.attemptsTo(SetTheInvoicePolicy.to({ ...policy }));
  }
}
