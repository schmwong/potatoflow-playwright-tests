/**
 * @fileoverview OpenTheOrdersList: from the first screen, open the delivery orders.
 * @module tasks/navigation/OpenTheOrdersList
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { HomeLocators } from '../../ui/locators/shell';

export class OpenTheOrdersList implements Task {
  static now(): OpenTheOrdersList {
    return new OpenTheOrdersList();
  }

  getStepName(): string {
    return 'Open the delivery orders';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(HomeLocators.orders, 'Delivery orders'));
  }
}
