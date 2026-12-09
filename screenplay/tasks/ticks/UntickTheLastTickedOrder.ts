/**
 * @fileoverview UntickTheLastTickedOrder: untick the one ticked order. With nothing left ticked the lock lets go.
 * @module tasks/ticks/UntickTheLastTickedOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { nthOf, OrdersLocators, tickLabelOf } from '../../ui/locators/orders';

export class UntickTheLastTickedOrder implements Task {
  static now(): UntickTheLastTickedOrder {
    return new UntickTheLastTickedOrder();
  }

  getStepName(): string {
    return 'Untick the ticked order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(tickLabelOf(nthOf(OrdersLocators.tickedCards, 0)), 'the tick box'));
  }
}
