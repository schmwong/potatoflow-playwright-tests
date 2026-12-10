/**
 * @fileoverview TurnTheOrderOfTheListRound: press the Date order button to reverse the list (newest first to
 * oldest first, and back).
 * @module tasks/orders/TurnTheOrderOfTheListRound
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrdersLocators } from '../../ui/locators/orders';

export class TurnTheOrderOfTheListRound implements Task {
  static now(): TurnTheOrderOfTheListRound {
    return new TurnTheOrderOfTheListRound();
  }

  getStepName(): string {
    return 'Turn the order of the list round';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrdersLocators.sortDate, 'the Date order button'));
  }
}
