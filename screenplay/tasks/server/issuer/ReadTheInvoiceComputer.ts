/**
 * @fileoverview ReadTheInvoiceComputer: read who holds the computer that issues invoices, who waits for it, and
 * the settings (account admin only).
 * @module tasks/server/issuer/ReadTheInvoiceComputer
 * @category Tasks
 */
import type { Actor } from '../../../core/Actor';
import type { Task } from '../../../core/Task';
import { ROUTES } from '../../../../tests/support/routes';
import { CallTheServer } from '../CallTheServer';

export class ReadTheInvoiceComputer implements Task {
  static now(): ReadTheInvoiceComputer {
    return new ReadTheInvoiceComputer();
  }

  getStepName(): string {
    return 'Read who holds the invoice computer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(CallTheServer.get(ROUTES.issuer));
  }
}
