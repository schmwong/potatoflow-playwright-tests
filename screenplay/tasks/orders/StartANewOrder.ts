/**
 * @fileoverview StartANewOrder: on the order list, press New order and wait for the sheet's Billed To boxes.
 * @module tasks/orders/StartANewOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { OrdersLocators } from '../../ui/locators/orders';

export class StartANewOrder implements Task {
  static now(): StartANewOrder {
    return new StartANewOrder();
  }

  getStepName(): string {
    return 'Start a new delivery order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrdersLocators.newOrder, 'New order'), WaitFor.shown(OrderSheetLocators.billedName, 'the Billed To name box'));
  }
}
