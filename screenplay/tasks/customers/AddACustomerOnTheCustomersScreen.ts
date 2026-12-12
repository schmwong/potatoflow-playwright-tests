/**
 * @fileoverview AddACustomerOnTheCustomersScreen: press + Add customer on the Customers screen, fill the Add New Customer box and press Add this customer; the customer is saved at once (contract 5.2h).
 * @module tasks/customers/AddACustomerOnTheCustomersScreen
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomersLocators, NewCustomerLocators } from '../../ui/locators/customers';
import { FillTheNewCustomer, type NewCustomerDetails } from './FillTheNewCustomer';
import { PressInTheNewCustomerDialog } from './PressInTheNewCustomerDialog';

export class AddACustomerOnTheCustomersScreen implements Task {
  private constructor(private readonly details: Required<Pick<NewCustomerDetails, 'name' | 'phone'>> & NewCustomerDetails) {}

  static with(details: Required<Pick<NewCustomerDetails, 'name' | 'phone'>> & NewCustomerDetails): AddACustomerOnTheCustomersScreen {
    return new AddACustomerOnTheCustomersScreen(details);
  }

  getStepName(): string {
    return 'Add a customer from the Customers screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(CustomersLocators.add, '+ Add customer'),
      WaitFor.shown(NewCustomerLocators.dialog, 'the Add New Customer box'),
      FillTheNewCustomer.with(this.details),
      PressInTheNewCustomerDialog.add(),
      WaitFor.gone(NewCustomerLocators.dialog, 'the Add New Customer box'),
    );
  }
}
