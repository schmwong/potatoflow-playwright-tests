/**
 * @fileoverview EditTheCustomer: on the Customers screen, press Edit on the row of the customer with this name and wait for
 * the form (`customers-editor`). Managers only: a viewer has no Edit.
 * @module tasks/customers/EditTheCustomer
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerFormLocators, inCustomerItem } from '../../ui/locators/customers';

export class EditTheCustomer implements Task {
  private constructor(private readonly name: string) {}

  static named(name: string): EditTheCustomer {
    return new EditTheCustomer(name);
  }

  getStepName(): string {
    return 'Edit the customer on the Customers screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(inCustomerItem(this.name, 'customers-edit'), 'Edit on the customer'),
      WaitFor.shown(CustomerFormLocators.form('screen'), 'the customer form'),
    );
  }
}
