/**
 * @fileoverview FinishEditingTheOrder: press Done on an order sheet being edited. When the billed customer was changed on an
 * order that is on a draft invoice, the sheet asks "Move this DO?" first (contract 5.2f).
 * @module tasks/orders/FinishEditingTheOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class FinishEditingTheOrder implements Task {
  static now(): FinishEditingTheOrder {
    return new FinishEditingTheOrder();
  }

  getStepName(): string {
    return 'Press Done on the order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrderSheetLocators.done, 'Done'));
  }
}
