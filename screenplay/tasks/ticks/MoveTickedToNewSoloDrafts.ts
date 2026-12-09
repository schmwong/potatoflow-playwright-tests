/**
 * @fileoverview MoveTickedToNewSoloDrafts: press New Solo Draft(s); each ticked order gets a draft of its own.
 * @module tasks/ticks/MoveTickedToNewSoloDrafts
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrdersLocators } from '../../ui/locators/orders';

export class MoveTickedToNewSoloDrafts implements Task {
  static now(): MoveTickedToNewSoloDrafts {
    return new MoveTickedToNewSoloDrafts();
  }

  getStepName(): string {
    return 'Move the ticked orders to new solo drafts';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrdersLocators.moveSolo, 'New Solo Draft(s)'));
  }
}
