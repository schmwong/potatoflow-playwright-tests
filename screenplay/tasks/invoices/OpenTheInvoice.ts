/**
 * @fileoverview OpenTheInvoice: open a customer invoice that is in one state (draft or issued) from the invoice list.
 * @module tasks/invoices/OpenTheInvoice
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import type { Customer } from '../../support/data/customers';
import { invoiceCardsBilledTo, invoiceOpenOf, type InvoiceState } from '../../ui/locators/invoices';

export class OpenTheInvoice implements Task {
  private constructor(
    private readonly customer: Customer,
    private readonly state: InvoiceState,
  ) {}

  static draftOf(customer: Customer): OpenTheInvoice {
    return new OpenTheInvoice(customer, 'DRAFT');
  }
  static issuedOf(customer: Customer): OpenTheInvoice {
    return new OpenTheInvoice(customer, 'ISSUED');
  }

  getStepName(): string {
    return `Open the ${this.state === 'DRAFT' ? 'draft' : 'issued'} invoice of the customer`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(invoiceOpenOf(invoiceCardsBilledTo(this.customer.name, this.state)), 'the invoice card'));
  }
}
