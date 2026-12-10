/**
 * @fileoverview ClearTheSelection: press Clear selection on the move bar; every tick is let go.
 * @module tasks/ticks/ClearTheSelection
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrdersLocators } from '../../ui/locators/orders';

export class ClearTheSelection implements Task {
  static now(): ClearTheSelection {
    return new ClearTheSelection();
  }

  getStepName(): string {
    return 'Clear the selection';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrdersLocators.pickClear, 'Clear selection'));
  }
}
