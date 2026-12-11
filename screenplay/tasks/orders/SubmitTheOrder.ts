/**
 * @fileoverview SubmitTheOrder: press Submit on the order sheet. The test's Then says what came of it (the DO number, or a
 * refusal under Billed To).
 * @module tasks/orders/SubmitTheOrder
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class SubmitTheOrder implements Task {
  private constructor(private readonly waitForTheSave: boolean) {}

  /** Press Submit and go on at once. */
  static now(): SubmitTheOrder {
    return new SubmitTheOrder(false);
  }

  /** Press Submit and wait until the order has its DO number, so nothing after it leaves the sheet too soon. */
  static andWaitForTheSave(): SubmitTheOrder {
    return new SubmitTheOrder(true);
  }

  getStepName(): string {
    return this.waitForTheSave ? 'Submit the order and wait for it to be saved' : 'Press Submit on the order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrderSheetLocators.submit, 'Submit order'));
    if (this.waitForTheSave) await actor.attemptsTo(WaitFor.shown(OrderSheetLocators.savedDoNumber, 'the number of the saved order'));
  }
}
