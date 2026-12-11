/**
 * @fileoverview OpenTheOrderForEditing: from the first screen, open the customer's saved order and press Edit, so the
 * sheet has its boxes (Billed To, the address, the items). A saved order opens in view mode (contract 5.5.7).
 * @module tasks/orders/OpenTheOrderForEditing
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { OpenAnOrder } from './OpenAnOrder';

export class OpenTheOrderForEditing implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): OpenTheOrderForEditing {
    return new OpenTheOrderForEditing(customer);
  }

  getStepName(): string {
    return 'Open the order of the customer and press Edit';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheOrdersList.now(),
      OpenAnOrder.of(this.customer),
      Click.on(OrderSheetLocators.edit, 'Edit'),
      WaitFor.shown(OrderSheetLocators.billedName, 'the Billed To name box'),
    );
  }
}
