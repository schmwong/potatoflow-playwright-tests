/**
 * @fileoverview SearchTheCustomers: type words into the Customers search box.
 * @module tasks/customers/SearchTheCustomers
 * @category Tasks
 */
import type { Actor } from '../../core/Actor';
import type { Task } from '../../core/Task';
import { Fill } from '../../interactions/Fill';
import { CustomersLocators } from '../../ui/locators/customers';

export class SearchTheCustomers implements Task {
  private constructor(private readonly words: string) {}

  static for(words: string): SearchTheCustomers {
    return new SearchTheCustomers(words);
  }

  getStepName(): string {
    return 'Search the customers';
  }

  async performAs(actor: Actor): Promise<void> {
    await actor.attemptsTo(Fill.field(CustomersLocators.search, 'the search box').with(this.words));
  }
}
