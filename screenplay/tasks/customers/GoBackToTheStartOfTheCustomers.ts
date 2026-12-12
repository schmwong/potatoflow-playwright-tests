/**
 * @fileoverview GoBackToTheStartOfTheCustomers: press Back to start, shown after a letter of the rail was pressed.
 * @module tasks/customers/GoBackToTheStartOfTheCustomers
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { CustomersLocators } from '../../ui/locators/customers';

export class GoBackToTheStartOfTheCustomers implements Task {
  static now(): GoBackToTheStartOfTheCustomers {
    return new GoBackToTheStartOfTheCustomers();
  }

  getStepName(): string {
    return 'Go back to the start of the Customers list';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(CustomersLocators.backToStart, 'Back to start'));
  }
}
