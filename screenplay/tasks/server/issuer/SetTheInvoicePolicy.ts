/**
 * @fileoverview SetTheInvoicePolicy: the account admin sets "Require online for invoice issue" and/or the claim
 * window (1 to 1440 minutes). A field left out keeps its value.
 * @module tasks/server/issuer/SetTheInvoicePolicy
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class SetTheInvoicePolicy implements Task {
  private constructor(
    private readonly fields: Record<string, unknown>,
    private readonly requestNumber?: string,
  ) {}

  /** Set these fields, which may hold values the server must refuse. */
  static to(fields: Record<string, unknown>): SetTheInvoicePolicy {
    return new SetTheInvoicePolicy(fields);
  }

  /** Use this request number, to repeat a request. */
  withRequestNumber(requestNumber: string): SetTheInvoicePolicy {
    return new SetTheInvoicePolicy(this.fields, requestNumber);
  }

  getStepName(): string {
    return 'Set the invoice policy';
  }

  async performAs(actor: Actor): Promise<void> {
    const call = CallTheServer.post(ROUTES.policy, this.fields);
    await actor.attemptsTo(this.requestNumber ? call.withRequestNumber(this.requestNumber) : call);
  }
}
