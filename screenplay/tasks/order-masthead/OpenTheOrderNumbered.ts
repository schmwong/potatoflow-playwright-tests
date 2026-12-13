/**
 * @fileoverview Open the order with this number from the Orders list: search the list for the number, then press the card.
 * @module tasks/order-masthead/OpenTheOrderNumbered
 *
 * For a world with many orders, where a customer's first card is not the order a test made.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { billedHeadlineOf } from '../../ui/locators/orders';
import { orderCardNumbered } from '../../ui/locators/order-masthead';
import { OpenTheApp } from '../navigation/OpenTheApp';
import { OpenTheOrdersList } from '../navigation/OpenTheOrdersList';
import { SearchTheOrders } from '../orders/SearchTheOrders';

export class OpenTheOrderNumbered implements Task {
  private constructor(private readonly orderNumber: string) {}

  static of(orderNumber: string): OpenTheOrderNumbered {
    return new OpenTheOrderNumbered(orderNumber);
  }

  getStepName(): string {
    return `Open the order ${this.orderNumber}`;
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      OpenTheApp.now(),
      OpenTheOrdersList.now(),
      SearchTheOrders.for(this.orderNumber),
      Click.on(billedHeadlineOf(orderCardNumbered(this.orderNumber)), `the card of ${this.orderNumber}`),
    );
  }
}
