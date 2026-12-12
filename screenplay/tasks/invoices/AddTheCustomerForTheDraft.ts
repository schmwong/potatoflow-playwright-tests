/**
 * @fileoverview AddTheCustomerForTheDraft: in the Change customer dialog, type a name, press Add New Customer, fill the phone and
 * address in the dialog that opens and add the customer. The customer is saved at once and is then the one chosen
 * (contract 5.5.5, 2026-12-13 (a), and 5.2f).
 * @module tasks/invoices/AddTheCustomerForTheDraft
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { NewCustomerLocators } from '../../ui/locators/customers';
import { InvoiceRebillLocators as R } from '../../ui/locators/invoices';
import { FillTheNewCustomer } from '../customers/FillTheNewCustomer';
import { PressInTheNewCustomerDialog } from '../customers/PressInTheNewCustomerDialog';

export class AddTheCustomerForTheDraft implements Task {
  private constructor(private readonly customer: Customer) {}

  static named(customer: Customer): AddTheCustomerForTheDraft {
    return new AddTheCustomerForTheDraft(customer);
  }

  getStepName(): string {
    return 'Add a new customer for the draft through Add New Customer';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Fill.field(R.name, 'the name box of Change customer').with(this.customer.name),
      Click.on(R.addNew, 'Add New Customer'),
      WaitFor.shown(NewCustomerLocators.dialog, 'the Add New Customer dialog'),
      FillTheNewCustomer.with({ phone: this.customer.phone, address: this.customer.address }),
      PressInTheNewCustomerDialog.add(),
      WaitFor.gone(NewCustomerLocators.dialog, 'the Add New Customer dialog'),
      WaitFor.shown(R.ask, 'the sentence about what will happen'),
    );
  }
}
