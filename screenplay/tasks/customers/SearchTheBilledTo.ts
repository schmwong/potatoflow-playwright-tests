/**
 * @fileoverview SearchTheBilledTo: on a new order sheet, type words into the Billed To name box, which opens the type-ahead and narrows it (contract 5.2g).
 * @module tasks/customers/SearchTheBilledTo
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { OrderSheetLocators } from '../../ui/locators/order-sheet';

export class SearchTheBilledTo implements Task {
  private constructor(private readonly words: string) {}

  static for(words: string): SearchTheBilledTo {
    return new SearchTheBilledTo(words);
  }

  getStepName(): string {
    return 'Search the type-ahead under Billed To';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Fill.field(OrderSheetLocators.billedName, 'the billed name').with(this.words));
  }
}
