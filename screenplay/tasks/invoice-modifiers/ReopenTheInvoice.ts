/**
 * @fileoverview ReopenTheInvoice: open the app afresh (a reload) and open the customer's draft or issued invoice from the list.
 * @module tasks/invoice-modifiers/ReopenTheInvoice
 * @category Tasks
 *
 * On a phone use `onAPhoneOf`. Used to see what an invoice holds after the screen was left, and for a person (a viewer, a manager's other tab) who opens an
 * invoice another person made.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import type { Customer } from '../../support/data/customers';
import { Click } from '../../interactions/Click';
import { invoiceCardsBilledTo, invoiceOpenOf } from '../../ui/locators/invoices';
import { OpenTheInvoice } from '../invoices/OpenTheInvoice';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheInvoicesList } from '../navigation/OpenTheInvoicesList';

export class ReopenTheInvoice implements Task {
  private constructor(
    private readonly customer: Customer,
    private readonly state: 'draft' | 'issued' | 'on a phone',
  ) {}

  static draftOf(customer: Customer): ReopenTheInvoice {
    return new ReopenTheInvoice(customer, 'draft');
  }

  static issuedOf(customer: Customer): ReopenTheInvoice {
    return new ReopenTheInvoice(customer, 'issued');
  }

  /**
   * On a phone the cards do not carry the stage of the invoice (`data-stage`), so the card is found by who it is billed to. The
   * customer is the test's own, so it has one invoice.
   */
  static onAPhoneOf(customer: Customer): ReopenTheInvoice {
    return new ReopenTheInvoice(customer, 'on a phone');
  }

  getStepName(): string {
    return `Open the app again and open the ${this.state} invoice of the customer`;
  }

  async performAs(actor: Actor): Promise<void> {
    const open =
      this.state === 'on a phone'
        ? Click.on(invoiceOpenOf(invoiceCardsBilledTo(this.customer.name)), 'the invoice card')
        : this.state === 'draft'
          ? OpenTheInvoice.draftOf(this.customer)
          : OpenTheInvoice.issuedOf(this.customer);
    await actor.attemptsTo(OpenTheApp.now(), OpenTheInvoicesList.now(), open);
  }
}
