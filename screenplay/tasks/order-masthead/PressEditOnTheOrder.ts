/**
 * @fileoverview Press Edit on a saved order's sheet and wait for the Billed To box.
 * @module tasks/order-masthead/PressEditOnTheOrder
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Click } from '../../interactions/Click';
import { WaitFor } from '../../interactions/WaitFor';
import { OrderMastheadLocators as O } from '../../ui/locators/order-masthead';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class PressEditOnTheOrder implements Task {
  static now(): PressEditOnTheOrder {
    return new PressEditOnTheOrder();
  }

  getStepName(): string {
    return 'Press Edit on the order';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Click.on(OrderSheetLocators.edit, 'Edit'), WaitFor.shown(O.select, 'the Masthead choice'));
  }
}
