/**
 * @fileoverview NoteTheInvoiceFigures: on an open invoice, remember its number (`invoice-number`) and the sum its total
 * shows (`invoice-total` reads "Total" then the amount; only the amount, such as `$25.00`, is kept), to compare after an edit.
 * @module tasks/invoices/NoteTheInvoiceFigures
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { TextOf } from '../../questions/common/TextOf';
import { MEMORY } from '../../support/memory';
import { IssuedInvoiceLocators } from '../../ui/locators/invoices';

export class NoteTheInvoiceFigures implements Task {
  static now(): NoteTheInvoiceFigures {
    return new NoteTheInvoiceFigures();
  }

  getStepName(): string {
    return 'Note the number and the total of the invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    actor.remember(MEMORY.invoiceNumber, (await actor.asks(TextOf.first(IssuedInvoiceLocators.number))).trim());
    const total = await actor.asks(TextOf.first(IssuedInvoiceLocators.total));
    const sum = /\$[\d,]+\.\d{2}/.exec(total)?.[0];
    if (!sum) throw new Error('The invoice total shows no sum of money.');
    actor.remember(MEMORY.invoiceTotal, sum);
  }
}
