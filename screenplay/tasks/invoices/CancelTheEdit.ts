/**
 * @fileoverview CancelTheEdit: on the invoice edit screen, press Cancel Edit in the panel and wait for the invoice in
 * view mode (contract 5.5.7: the invoice and its orders are untouched).
 * @module tasks/invoices/CancelTheEdit
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { InvoiceEditLocators, IssuedInvoiceLocators } from '../../ui/locators/invoices';
import { ScreenLocators } from '../../ui/locators/shell';

export class CancelTheEdit implements Task {
  static now(): CancelTheEdit {
    return new CancelTheEdit();
  }

  getStepName(): string {
    return 'Cancel the edit';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(InvoiceEditLocators.cancel, 'Cancel Edit'),
      WaitFor.shown(ScreenLocators.invoice, 'the invoice in view mode'),
      WaitFor.shown(IssuedInvoiceLocators.edit, 'Edit invoice'),
    );
  }
}
