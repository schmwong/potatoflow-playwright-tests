/**
 * @fileoverview TakeTheInvoiceComputerAway: the account admin takes the computer away from its holder.
 * @module tasks/server/issuer/TakeTheInvoiceComputerAway
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class TakeTheInvoiceComputerAway implements Task {
  static now(): TakeTheInvoiceComputerAway {
    return new TakeTheInvoiceComputerAway();
  }

  getStepName(): string {
    return 'Take the invoice computer away';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.post(ROUTES.revoke));
  }
}
