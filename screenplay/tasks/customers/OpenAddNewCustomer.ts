/**
 * @fileoverview OpenAddNewCustomer: under Billed To, type a name (and a phone number) and press Add New Customer, the last
 * row of the type-ahead, then wait for the dialog (contract 5.2f).
 * @module tasks/customers/OpenAddNewCustomer
 * @category Tasks
 *
 * The dialog starts with the name and phone typed under Billed To. The phone is typed first: moving to the phone box
 * closes the type-ahead, so the name box is the last one touched and its list is open.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { Fill } from '../../interactions/Fill';
import { WaitFor } from '../../interactions/WaitFor';
import { BilledToLocators, NewCustomerLocators } from '../../ui/locators/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class OpenAddNewCustomer implements Task {
  private constructor(
    private readonly name: string,
    private readonly phone: string,
  ) {}

  static for(details: { name: string; phone?: string }): OpenAddNewCustomer {
    return new OpenAddNewCustomer(details.name, details.phone ?? '');
  }

  getStepName(): string {
    return 'Press Add New Customer under Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Fill.field(OrderSheetLocators.billedPhone, 'the billed phone').with(this.phone),
      Fill.field(OrderSheetLocators.billedName, 'the billed name').with(this.name),
      Click.on(BilledToLocators.addNew, 'Add New Customer'),
      WaitFor.shown(NewCustomerLocators.dialog, 'the Add New Customer dialog'),
    );
  }
}
