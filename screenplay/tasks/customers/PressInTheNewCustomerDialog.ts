/**
 * @fileoverview PressInTheNewCustomerDialog: press one of the buttons of the Add New Customer dialog, or Escape (contract 5.2f).
 * @module tasks/customers/PressInTheNewCustomerDialog
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Press } from '../../interactions/Press';
import type { Target } from '../../core/Target';
import { NewCustomerLocators as N } from '../../ui/locators/customers';

export class PressInTheNewCustomerDialog implements Task {
  private constructor(
    private readonly what: string,
    private readonly target: Target | null,
  ) {}

  /** Add this customer. */
  static add(): PressInTheNewCustomerDialog {
    return new PressInTheNewCustomerDialog('Add this customer', N.add);
  }

  /** Add anyway (the button that replaces Add this customer when a like customer exists). */
  static addAnyway(): PressInTheNewCustomerDialog {
    return new PressInTheNewCustomerDialog('Add anyway', N.addAnyway);
  }

  /** Use this customer, on the first match. */
  static useThatCustomer(): PressInTheNewCustomerDialog {
    return new PressInTheNewCustomerDialog('Use this customer', N.use);
  }

  static close(): PressInTheNewCustomerDialog {
    return new PressInTheNewCustomerDialog('Close', N.close);
  }

  static escape(): PressInTheNewCustomerDialog {
    return new PressInTheNewCustomerDialog('Escape', null);
  }

  getStepName(): string {
    return `Press ${this.what} in the Add New Customer dialog`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(this.target ? Click.on(this.target, this.what) : Press.key('Escape'));
  }
}
