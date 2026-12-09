/**
 * @fileoverview ClaimTheInvoiceComputer: a manager asks for the computer that issues invoices. The answer is
 * `GRANTED`, `WAITING` or `ALREADY_HOLDER`, or a refusal.
 * @module tasks/server/issuer/ClaimTheInvoiceComputer
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class ClaimTheInvoiceComputer implements Task {
  static now(): ClaimTheInvoiceComputer {
    return new ClaimTheInvoiceComputer();
  }

  getStepName(): string {
    return 'Claim the invoice computer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.post(ROUTES.claim));
  }
}
