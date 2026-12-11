/**
 * @fileoverview ChangeTheCustomer: on the Customers screen, edit the customer with this name, type the new details and
 * save, then wait for the screen to say it was saved. Managers only.
 * @module tasks/customers/ChangeTheCustomer
 * @category Tasks
 *
 * @example await actor.attemptsTo(ChangeTheCustomer.named(alpha.name).to({ company: 'E2E Renamed', phone: '81234567' }));
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomersLocators } from '../../ui/locators/customers';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { EditTheCustomer } from './EditTheCustomer';
import { FillTheCustomerForm, type CustomerDetails } from './FillTheCustomerForm';
import { OpenTheCustomers } from './OpenTheCustomers';
import { SaveTheCustomer } from './SaveTheCustomer';

export class ChangeTheCustomer implements Task {
  private constructor(
    private readonly name: string,
    private readonly details: CustomerDetails,
  ) {}

  /** `name` is the customer's name now. */
  static named(name: string) {
    return { to: (details: CustomerDetails): ChangeTheCustomer => new ChangeTheCustomer(name, details) };
  }

  getStepName(): string {
    return 'Change the details of the customer on the Customers screen';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheCustomers.now(),
      EditTheCustomer.named(this.name),
      FillTheCustomerForm.in('screen').with(this.details),
      SaveTheCustomer.in('screen'),
      WaitFor.shown(CustomersLocators.flash, 'the sentence that the details were saved'),
    );
  }
}
