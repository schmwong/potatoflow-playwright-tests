/**
 * @fileoverview PressInTheChangeCustomerDialog: press Change customer (to confirm) or Cancel in the dialog, and wait for the dialog
 * to close (contract 5.5.5, 2026-12-13 (a)).
 * @module tasks/invoices/PressInTheChangeCustomerDialog
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Target } from '../../core/Target';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { InvoiceRebillLocators as R } from '../../ui/locators/invoices';

export class PressInTheChangeCustomerDialog implements Task {
  private constructor(
    private readonly what: string,
    private readonly target: Target,
  ) {}

  /** Change customer: the draft is replaced by a new one for the chosen customer. */
  static confirm(): PressInTheChangeCustomerDialog {
    return new PressInTheChangeCustomerDialog('Change customer', R.confirm);
  }

  static cancel(): PressInTheChangeCustomerDialog {
    return new PressInTheChangeCustomerDialog('Cancel', R.keep);
  }

  getStepName(): string {
    return `Press ${this.what} in the Change customer dialog`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(this.target, this.what), WaitFor.gone(R.dialog, 'the Change customer dialog'));
  }
}
