/**
 * @fileoverview MarkTheInvoicePaid: mark the open issued invoice paid and confirm. It moves to the Paid bucket; its number stays.
 * @module tasks/invoices/MarkTheInvoicePaid
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { InvoiceLocators } from '../../ui/locators/invoices';
import { PressThenConfirm } from './PressThenConfirm';

export class MarkTheInvoicePaid implements Task {
  static now(): MarkTheInvoicePaid {
    return new MarkTheInvoicePaid();
  }

  getStepName(): string {
    return 'Mark the invoice paid';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(PressThenConfirm.for('Mark paid', InvoiceLocators.markPaid, InvoiceLocators.paidConfirm));
  }
}
