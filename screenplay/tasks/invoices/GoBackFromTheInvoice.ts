/**
 * @fileoverview GoBackFromTheInvoice: press Back on an open invoice to return to the invoice list.
 * @module tasks/invoices/GoBackFromTheInvoice
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { InvoiceLocators } from '../../ui/locators/invoices';

export class GoBackFromTheInvoice implements Task {
  static now(): GoBackFromTheInvoice {
    return new GoBackFromTheInvoice();
  }

  getStepName(): string {
    return 'Go back from the invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(InvoiceLocators.back, 'Back'));
  }
}
