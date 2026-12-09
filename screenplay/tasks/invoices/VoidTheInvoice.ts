/**
 * @fileoverview VoidTheInvoice: void the open invoice and confirm. It moves to the Voided bucket; its number stays.
 * @module tasks/invoices/VoidTheInvoice
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { InvoiceLocators } from '../../ui/locators/invoices';
import { PressThenConfirm } from './PressThenConfirm';

export class VoidTheInvoice implements Task {
  static now(): VoidTheInvoice {
    return new VoidTheInvoice();
  }

  getStepName(): string {
    return 'Void the invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(PressThenConfirm.for('Void invoice', InvoiceLocators.void, InvoiceLocators.voidConfirm));
  }
}
