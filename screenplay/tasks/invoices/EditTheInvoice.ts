/**
 * @fileoverview EditTheInvoice: on an issued invoice, press Edit invoice and wait for its orders on the paper of
 * `screen-invoice-edit` (contract 5.5.5, 5.5.7).
 * @module tasks/invoices/EditTheInvoice
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { InvoiceEditLocators, IssuedInvoiceLocators } from '../../ui/locators/invoices';

export class EditTheInvoice implements Task {
  static now(): EditTheInvoice {
    return new EditTheInvoice();
  }

  getStepName(): string {
    return 'Edit the issued invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(IssuedInvoiceLocators.edit, 'Edit invoice'),
      WaitFor.shown(InvoiceEditLocators.screen, 'the invoice edit screen'),
      WaitFor.shown(InvoiceEditLocators.quantity(0, 0), 'the first item of the first order on the paper'),
    );
  }
}
