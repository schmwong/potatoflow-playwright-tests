/**
 * @fileoverview MoveTickedToTheOtherDraft: press Move to Existing Draft…, then choose the draft the dialog offers.
 * @module tasks/ticks/MoveTickedToTheOtherDraft
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrdersLocators } from '../../ui/locators/orders';
import { PickFirstDraftToMoveTo } from './PickFirstDraftToMoveTo';

export class MoveTickedToTheOtherDraft implements Task {
  static now(): MoveTickedToTheOtherDraft {
    return new MoveTickedToTheOtherDraft();
  }

  getStepName(): string {
    return 'Move the ticked orders to the customer other draft invoice';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrdersLocators.moveExisting, 'Move to Existing Draft…'), PickFirstDraftToMoveTo.now());
  }
}
