/**
 * @fileoverview RewriteTheOrder: from the first screen, open the customer's saved order, change its address and first item
 * and press Done, and wait until the sheet is back to plain text. A new version of the order is written on the customers
 * as they are that day. The customer's name on the card is the name now.
 * @module tasks/orders/RewriteTheOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { WaitFor } from '../../interactions/WaitFor';
import type { Customer } from '../../support/data/customers';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { ChangeTheOrder } from './ChangeTheOrder';
import { FinishEditingTheOrder } from './FinishEditingTheOrder';
import { OpenTheOrderForEditing } from './OpenTheOrderForEditing';

export class RewriteTheOrder implements Task {
  private constructor(private readonly customer: Customer) {}

  static of(customer: Customer): RewriteTheOrder {
    return new RewriteTheOrder(customer);
  }

  getStepName(): string {
    return 'Change the order and press Done, so a new version is written';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheOrderForEditing.of(this.customer),
      ChangeTheOrder.to({ address: '7 New Address', item: 'E2E item 2' }),
      FinishEditingTheOrder.now(),
      WaitFor.gone(OrderSheetLocators.done, 'Done, once the order is saved'),
    );
  }
}
