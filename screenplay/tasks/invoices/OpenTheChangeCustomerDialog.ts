/**
 * @fileoverview OpenTheChangeCustomerDialog: on an open plain draft invoice, press Change customer and wait for its dialog
 * (contract 5.5.5, 2026-12-13 (a)).
 * @module tasks/invoices/OpenTheChangeCustomerDialog
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { InvoiceRebillLocators as R } from '../../ui/locators/invoices';

export class OpenTheChangeCustomerDialog implements Task {
  static now(): OpenTheChangeCustomerDialog {
    return new OpenTheChangeCustomerDialog();
  }

  getStepName(): string {
    return 'Open Change customer on the draft invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(R.open, 'Change customer'), WaitFor.shown(R.dialog, 'the Change customer dialog'));
  }
}
