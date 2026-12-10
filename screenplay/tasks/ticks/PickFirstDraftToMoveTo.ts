/**
 * @fileoverview PickFirstDraftToMoveTo: task, in the Move to Existing Draft dialog choose the first
 * draft invoice offered and press Move.
 * @module tasks/ticks/PickFirstDraftToMoveTo
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { nthOf, OrdersLocators } from '../../ui/locators/orders';

export class PickFirstDraftToMoveTo implements Task {
  static now(): PickFirstDraftToMoveTo {
    return new PickFirstDraftToMoveTo();
  }

  getStepName(): string {
    return 'Choose the first draft invoice offered and press Move';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(nthOf(OrdersLocators.moveTargets, 0), 'the first draft offered'), Click.on(OrdersLocators.moveConfirm, 'the Move button'));
  }
}
