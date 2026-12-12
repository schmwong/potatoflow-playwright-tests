/**
 * @fileoverview OpenTheCustomerPage: on the Customers screen, press the row of the customer with this name and wait for the customer's page (`customer-details`, contract 5.2h).
 * @module tasks/customers/OpenTheCustomerPage
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerDetailsLocators, inCustomerItem } from '../../ui/locators/customers';

export class OpenTheCustomerPage implements Task {
  private constructor(private readonly name: string) {}

  static of(name: string): OpenTheCustomerPage {
    return new OpenTheCustomerPage(name);
  }

  getStepName(): string {
    return "Open the customer's page from the Customers list";
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(inCustomerItem(this.name, 'customers-item-name'), 'the row of the customer'),
      WaitFor.shown(CustomerDetailsLocators.page, "the customer's page"),
    );
  }
}
