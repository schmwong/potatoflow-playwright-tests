/**
 * @fileoverview NoteTheInvoiceNumber: remember the number on a customer issued invoice card, to compare later.
 * @module tasks/invoices/NoteTheInvoiceNumber
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { TextOf } from '../../questions/common/TextOf';
import type { Customer } from '../../support/data/customers';
import { MEMORY } from '../../support/memory';
import { invoiceCardsBilledTo, invoiceTitleOf } from '../../ui/locators/invoices';

export class NoteTheInvoiceNumber implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): NoteTheInvoiceNumber {
    return new NoteTheInvoiceNumber(customer);
  }

  getStepName(): string {
    return 'Note the invoice number of the customer';
  }

  async performAs(actor: Actor): Promise<void> {
    const title = await actor.asks(TextOf.first(invoiceTitleOf(invoiceCardsBilledTo(this.customer.name, 'ISSUED'))));
    actor.remember(MEMORY.invoiceNumber, title.trim());
  }
}
