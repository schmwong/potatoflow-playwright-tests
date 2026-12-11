/**
 * @fileoverview OpenTheCustomers: from the first screen, press Customers and wait for the list (or for the sentence that
 * there are none).
 * @module tasks/customers/OpenTheCustomers
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomersLocators, customersButton } from '../../ui/locators/customers';

export class OpenTheCustomers implements Task {
  static now(): OpenTheCustomers {
    return new OpenTheCustomers();
  }

  getStepName(): string {
    return 'Open the Customers screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(customersButton, 'Customers'), WaitFor.shown(CustomersLocators.listOrNone, 'the customers or the sentence that there are none'));
  }
}
