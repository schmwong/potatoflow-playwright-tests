/**
 * @fileoverview SubmitANewOrder: make a delivery order through the screens, and remember its DO number.
 * @module tasks/orders/SubmitANewOrder
 * @category Tasks
 *
 * The contract has no write routes, so tests that need orders make their own, billed to a customer built
 * by CustomerBuilder, so they never meet another test's orders.
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { TextOf } from '../../questions/common/TextOf';
import type { NewOrder } from '../../support/data/customers';
import { MEMORY } from '../../support/memory';
import { OrdersLocators } from '../../ui/locators/orders';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';
import { WaitFor } from '../../interactions/WaitFor';
import { FillOrderSheet } from './FillOrderSheet';

export class SubmitANewOrder implements Task {
  private constructor(private readonly order: NewOrder) {}

  static for(order: NewOrder): SubmitANewOrder {
    return new SubmitANewOrder(order);
  }

  getStepName(): string {
    return 'Submit a new delivery order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Click.on(OrdersLocators.newOrder, 'New order'),
      FillOrderSheet.with(this.order),
      Click.on(OrderSheetLocators.submit, 'Submit order'),
      WaitFor.shown(OrderSheetLocators.savedDoNumber, 'the number of the saved order'),
    );
    actor.remember(MEMORY.lastOrderNumber, (await actor.asks(TextOf.first(OrderSheetLocators.savedDoNumber))).trim());
    await actor.attemptsTo(Click.on(OrderSheetLocators.back, 'Back'));
  }
}
