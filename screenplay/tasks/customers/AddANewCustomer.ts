/**
 * @fileoverview AddANewCustomer: under Billed To, add a customer through Add New Customer: open the dialog with the name
 * and phone, press Add this customer, and wait for the dialog to close (contract 5.2f).
 * @module tasks/customers/AddANewCustomer
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import { NewCustomerLocators } from '../../ui/locators/customers';
import { FillTheNewCustomer, type NewCustomerDetails } from './FillTheNewCustomer';
import { OpenAddNewCustomer } from './OpenAddNewCustomer';
import { PressInTheNewCustomerDialog } from './PressInTheNewCustomerDialog';

export class AddANewCustomer implements Task {
  private constructor(private readonly details: Required<Pick<NewCustomerDetails, 'name' | 'phone'>> & NewCustomerDetails) {}

  static named(details: Required<Pick<NewCustomerDetails, 'name' | 'phone'>> & NewCustomerDetails): AddANewCustomer {
    return new AddANewCustomer(details);
  }

  getStepName(): string {
    return 'Add a new customer under Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    const { name, phone, ...more } = this.details;
    await actor.attemptsTo(
      OpenAddNewCustomer.for({ name, phone }),
      FillTheNewCustomer.with(more),
      PressInTheNewCustomerDialog.add(),
      WaitFor.gone(NewCustomerLocators.dialog, 'the Add New Customer dialog'),
    );
  }
}
