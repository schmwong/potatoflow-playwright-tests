/**
 * @fileoverview EditTheCustomer: on the Customers screen, open the customer's page with this name, press Edit there and wait for
 * the form (`customers-editor`). Managers only: a viewer has no Edit. Edit is on the customer's page, not on the row (2026-12-12 (b)).
 * @module tasks/customers/EditTheCustomer
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerFormLocators, CustomersLocators } from '../../ui/locators/customers';
import { OpenTheCustomerPage } from './OpenTheCustomerPage';

export class EditTheCustomer implements Task {
  private constructor(private readonly name: string) {}

  static named(name: string): EditTheCustomer {
    return new EditTheCustomer(name);
  }

  getStepName(): string {
    return 'Edit the customer from the Customers screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheCustomerPage.of(this.name),
      Click.on(CustomersLocators.edit, 'Edit on the customer\'s page'),
      WaitFor.shown(CustomerFormLocators.form('screen'), 'the customer form'),
    );
  }
}
