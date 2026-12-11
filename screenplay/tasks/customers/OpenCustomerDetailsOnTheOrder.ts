/**
 * @fileoverview OpenCustomerDetailsOnTheOrder: on an order sheet in edit mode, press Edit Customer Details under Billed To
 * and wait for the dialog (contract 5.2e).
 * @module tasks/customers/OpenCustomerDetailsOnTheOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { CustomerDialogLocators } from '../../ui/locators/customers';

export class OpenCustomerDetailsOnTheOrder implements Task {
  static now(): OpenCustomerDetailsOnTheOrder {
    return new OpenCustomerDetailsOnTheOrder();
  }

  getStepName(): string {
    return 'Open Edit Customer Details on the order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(CustomerDialogLocators.open, 'Edit Customer Details'), WaitFor.shown(CustomerDialogLocators.dialog, 'the customer dialog'));
  }
}
