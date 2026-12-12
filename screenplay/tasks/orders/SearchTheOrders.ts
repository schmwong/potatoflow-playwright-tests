/**
 * @fileoverview SearchTheOrders: type words into the search box of the delivery order list (contract 5.2g).
 * @module tasks/orders/SearchTheOrders
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { OrdersLocators } from '../../ui/locators/orders';

export class SearchTheOrders implements Task {
  private constructor(private readonly words: string) {}

  static for(words: string): SearchTheOrders {
    return new SearchTheOrders(words);
  }

  getStepName(): string {
    return 'Search the delivery orders';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Fill.field(OrdersLocators.search, 'the order search box').with(this.words));
  }
}
