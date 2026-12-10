/**
 * @fileoverview IssueTheInvoice: press Issue invoice. The invoice gets its number and is in the Unpaid bucket.
 * @module tasks/invoices/IssueTheInvoice
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { InvoiceLocators } from '../../ui/locators/invoices';

export class IssueTheInvoice implements Task {
  static now(): IssueTheInvoice {
    return new IssueTheInvoice();
  }

  getStepName(): string {
    return 'Issue the invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(InvoiceLocators.issue, 'Issue invoice'));
  }
}
