/**
 * @fileoverview GoBackFromTheOrder: press Back on an open order to return to the list.
 * @module tasks/orders/GoBackFromTheOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class GoBackFromTheOrder implements Task {
  static now(): GoBackFromTheOrder {
    return new GoBackFromTheOrder();
  }

  getStepName(): string {
    return 'Go back from the order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrderSheetLocators.back, 'Back'));
  }
}
