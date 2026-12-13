/**
 * @fileoverview TypeTheDeliveryTo: on a new order sheet, type words into the Delivery To name box, which opens its type-ahead (contract 5.2f).
 * @module tasks/masthead/TypeTheDeliveryTo
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { WaitFor } from '../../interactions/WaitFor';
import { DeliveryToPickerLocators } from '../../ui/locators/masthead';

export class TypeTheDeliveryTo implements Task {
  private constructor(private readonly words: string) {}

  static words(words: string): TypeTheDeliveryTo {
    return new TypeTheDeliveryTo(words);
  }

  getStepName(): string {
    return 'Type into the Delivery To name box';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(
      Fill.field(DeliveryToPickerLocators.name, 'the Delivery To name').with(this.words),
      WaitFor.shown(DeliveryToPickerLocators.option, 'a customer in the Delivery To type-ahead'),
    );
  }
}
